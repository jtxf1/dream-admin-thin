import { beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { createPinia, setActivePinia } from "pinia";
import { useSSEStore } from "@/store/modules/sse";

const { connectFetch, closeFetch } = vi.hoisted(() => ({
  connectFetch: vi.fn(),
  closeFetch: vi.fn()
}));

vi.mock("@/utils/sse", () => ({
  useEventSource: () => ({ connect: connectFetch, close: closeFetch })
}));

import { useMonitorStream } from "@/hooks/useMonitorStream";

class FakeEventSource {
  static instances: FakeEventSource[] = [];
  onmessage: ((e: MessageEvent) => void) | null = null;
  onopen: (() => void) | null = null;
  closed = false;
  private listeners = new Map<string, Array<() => void>>();

  constructor(public url: string) {
    FakeEventSource.instances.push(this);
  }

  close() {
    this.closed = true;
  }

  addEventListener(name: string, cb: () => void) {
    const list = this.listeners.get(name) ?? [];
    list.push(cb);
    this.listeners.set(name, list);
  }

  emit(name: string) {
    this.listeners.get(name)?.forEach(cb => cb());
  }

  message(data: string) {
    this.onmessage?.({ data } as MessageEvent);
  }
}

describe("useMonitorStream", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    FakeEventSource.instances = [];
    vi.stubGlobal("EventSource", FakeEventSource);
  });

  it("event-source 模式：保留原地址，解析消息并回调 onData", () => {
    const onData = vi.fn();
    const { connect, status } = useMonitorStream({
      mode: "event-source",
      url: "http://localhost:8888/auth/sse/objects2?token=abc",
      onData
    });

    expect(status.value).toBe("idle");
    connect();
    const source = FakeEventSource.instances[0];
    expect(source.url).toBe(
      "http://localhost:8888/auth/sse/objects2?token=abc"
    );

    source.onopen?.();
    expect(status.value).toBe("open");

    source.message('{"cpu":{"used":"12"}}');
    expect(onData).toHaveBeenCalledWith({ cpu: { used: "12" } });

    source.emit("error");
    expect(source.closed).toBe(true);
    expect(status.value).toBe("closed");
  });

  it("event-source 模式：解析失败交给 onError，close 可手动关闭", () => {
    const onData = vi.fn();
    const onError = vi.fn();
    const { connect, close, status } = useMonitorStream({
      mode: "event-source",
      url: "/sse",
      onData,
      onError
    });

    connect();
    FakeEventSource.instances[0].message("not-json");
    expect(onData).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledTimes(1);

    close();
    expect(FakeEventSource.instances[0].closed).toBe(true);
    expect(status.value).toBe("closed");
  });

  it("fetch-stream 模式：沿用原请求配置并轮转读取 store 缓冲", async () => {
    const store = useSSEStore();
    const onData = vi.fn();
    const request = {
      method: "POST",
      headers: { Authorization: "token" },
      body: JSON.stringify({ topic: "news" })
    };
    const { connect, status } = useMonitorStream({
      mode: "fetch-stream",
      url: "/auth/sse/objects",
      request,
      syncStoreStatus: true,
      onData
    });

    connect();
    expect(connectFetch).toHaveBeenCalledWith(
      "/auth/sse/objects",
      expect.objectContaining(request)
    );
    expect(status.value).toBe("connecting");

    const [, fetchOptions] = connectFetch.mock.calls[0];
    fetchOptions.onOpen();
    expect(status.value).toBe("open");
    expect(store.isConnected).toBe(true);

    // 缓冲中有两条数据：按游标轮转逐条推送
    store.updateSSEData("raw", [
      { cpu: { used: "1" } },
      { cpu: { used: "2" } }
    ]);
    await nextTick();
    expect(onData).toHaveBeenCalledWith({ cpu: { used: "1" } });

    store.updateSSEData("raw", [
      { cpu: { used: "1" } },
      { cpu: { used: "2" } }
    ]);
    await nextTick();
    expect(onData).toHaveBeenLastCalledWith({ cpu: { used: "2" } });
  });

  it("fetch-stream 模式：close 关闭连接并同步 store 状态", async () => {
    const store = useSSEStore();
    const onData = vi.fn();
    const { connect, close, status } = useMonitorStream({
      mode: "fetch-stream",
      url: "/auth/sse/objects",
      syncStoreStatus: true,
      onData
    });

    connect();
    connectFetch.mock.calls[0][1].onOpen();
    close();

    expect(closeFetch).toHaveBeenCalled();
    expect(status.value).toBe("closed");
    expect(store.isConnected).toBe(false);

    // close 后不再消费 store 数据
    store.updateSSEData("raw", [{ cpu: { used: "9" } }]);
    await nextTick();
    expect(onData).not.toHaveBeenCalled();
  });
});
