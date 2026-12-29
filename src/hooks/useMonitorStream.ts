import { getCurrentScope, onScopeDispose, readonly, ref, watch } from "vue";
import { useEventSource, type SSEOptions } from "@/utils/sse";
import { useSSEStore } from "@/store/modules/sse";
import type { Monitor } from "@/api/monitor/monitor";

/** 连接状态：对应 EventSource.readyState 的语义 */
export type MonitorStreamStatus = "idle" | "connecting" | "open" | "closed";

/**
 * 底层连接方式：
 * - `event-source`：原生 EventSource GET，后端推送单条 JSON 消息；
 * - `fetch-stream`：fetch 流式 POST，消息经 useSSEStore 缓冲后轮转读取。
 *
 * 两种方式的端点、请求参数与消息格式由调用方按原值传入，
 * hook 只统一生命周期、状态与数据出口，不单方面替换后端协议。
 */
export type MonitorStreamMode = "event-source" | "fetch-stream";

export interface IUseMonitorStreamOptions {
  /** 底层连接方式 */
  mode: MonitorStreamMode;
  /** 端点地址（保留原值，可配置但默认值不变） */
  url: string;
  /** `fetch-stream` 模式的请求配置（method / headers / body 等） */
  request?: Omit<SSEOptions, "onMessage" | "onOpen" | "onError">;
  /** 收到一条归一化前的监控数据 */
  onData: (data: Monitor) => void;
  /** 连接建立 */
  onOpen?: () => void;
  /** 连接或解析异常 */
  onError?: (error: unknown) => void;
  /** 是否同步 useSSEStore 的连接状态，默认 false */
  syncStoreStatus?: boolean;
  /** `event-source` 模式的消息解析，默认 JSON.parse */
  parseMessage?: (raw: string) => Monitor | null;
}

/**
 * 系统监控 SSE 连接统一入口
 * 屏蔽 EventSource / fetch-stream 差异，对外暴露 `{ connect(), close(), status }`
 *
 * @example
 * ```ts
 * const { connect } = useMonitorStream({
 *   mode: "event-source",
 *   url: "...",
 *   onData: push
 * });
 * onMounted(connect);
 * ```
 */
export function useMonitorStream(options: IUseMonitorStreamOptions) {
  const status = ref<MonitorStreamStatus>("idle");
  const { connect: connectFetch, close: closeFetch } = useEventSource();

  let eventSource: EventSource | null = null;
  let stopWatch: (() => void) | null = null;
  /** fetch-stream 模式在 sseStore.parsedData 中的轮转游标 */
  let cursor = 0;

  function close(): void {
    stopWatch?.();
    stopWatch = null;
    cursor = 0;

    if (eventSource) {
      eventSource.close();
      eventSource = null;
    }
    closeFetch();

    if (options.syncStoreStatus) {
      useSSEStore().setConnectionStatus(false);
    }
    status.value = "closed";
  }

  function connectFetchStream(): void {
    const sseStore = useSSEStore();

    // 与原 welcome 行为一致：监听 store 的缓冲数据并按游标轮转取值。
    // updateSSEData 每次整体替换 sseData，浅监听即可捕获，无需对高频缓冲做深度遍历
    stopWatch = watch(
      () => sseStore.sseData,
      newData => {
        if (!newData || newData.parsedData.length === 0) return;
        const list = newData.parsedData;
        if (cursor >= list.length) cursor = 0;
        const latest = list[cursor] as Monitor;
        cursor += 1;
        if (cursor >= list.length) cursor = 0;
        if (latest) options.onData(latest);
      }
    );

    void connectFetch(options.url, {
      ...options.request,
      onOpen: () => {
        status.value = "open";
        if (options.syncStoreStatus) sseStore.setConnectionStatus(true);
        options.onOpen?.();
      },
      onError: error => {
        options.onError?.(error);
      }
    });
  }

  function connectEventSource(): void {
    eventSource = new EventSource(options.url);

    eventSource.onmessage = (e: MessageEvent) => {
      try {
        const data = options.parseMessage
          ? options.parseMessage(e.data)
          : (JSON.parse(e.data) as Monitor);
        if (data) options.onData(data);
      } catch (error) {
        options.onError?.(
          error instanceof Error
            ? new Error(`${error.message}：${e.data}`)
            : error
        );
      }
    };

    eventSource.onopen = () => {
      status.value = "open";
      options.onOpen?.();
    };

    // 与原 server 页面行为一致：error 事件直接关闭连接
    eventSource.addEventListener("error", () => close());
  }

  function connect(): void {
    close();
    status.value = "connecting";
    if (options.mode === "fetch-stream") {
      connectFetchStream();
    } else {
      connectEventSource();
    }
  }

  // 组件卸载时自动清理，避免在测试/非组件环境下产生警告
  if (getCurrentScope()) {
    onScopeDispose(close);
  }

  return {
    connect,
    close,
    status: readonly(status)
  };
}
