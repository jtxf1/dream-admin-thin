import { reactive, ref } from "vue";
import dayjs from "dayjs";
import type { Monitor } from "@/api/monitor/monitor";

export interface IUseMonitorDataOptions {
  /** 折线图保留的最大点数，0 表示不限制，默认 10 */
  maxPoints?: number;
  /** Swap 使用字段，默认 used */
  swapField?: "used" | "usageRate";
}

/**
 * 系统监控数据归一化
 * 统一处理 CPU/内存/Swap 数值、GiB 后缀与折线图滚动窗口
 */
export function useMonitorData(options: IUseMonitorDataOptions = {}) {
  const maxPoints = options.maxPoints ?? 10;
  const swapField = options.swapField ?? "used";

  const monitor = reactive<Monitor>({});
  const cpuValue = ref(0);
  const romValue = ref(0);
  const swapValue = ref(0);
  const cpuData = ref([0]);
  const romData = ref([0]);
  const xData = ref([dayjs().format("HH:mm:ss")]);

  function push(raw: Monitor | null | undefined): void {
    if (!raw) return;
    Object.assign(monitor, raw);

    const cpu = parseFloat(String(raw.cpu?.used ?? "0")) || 0;
    const rom =
      parseFloat(String(raw.memory?.used ?? "0").replace(/\s*GiB\s*$/, "")) ||
      0;
    const swap =
      parseFloat(String(raw.swap?.[swapField] ?? raw.swap?.used ?? "0")) || 0;

    cpuValue.value = cpu;
    romValue.value = rom;
    swapValue.value = swap;

    // 整体替换数组：浅监听即可捕获数据变化，避免对高频折线数据做深度遍历
    const slice = <T>(list: T[]) =>
      maxPoints > 0 ? list.slice(-maxPoints) : list;
    cpuData.value = slice([...cpuData.value, cpu]);
    romData.value = slice([...romData.value, rom]);
    xData.value = slice([...xData.value, dayjs().format("HH:mm:ss")]);
  }

  function reset(): void {
    Object.keys(monitor).forEach(key => {
      delete (monitor as Record<string, unknown>)[key];
    });
    cpuValue.value = 0;
    romValue.value = 0;
    swapValue.value = 0;
    cpuData.value = [0];
    romData.value = [0];
    xData.value = [dayjs().format("HH:mm:ss")];
  }

  return {
    monitor,
    cpuValue,
    romValue,
    swapValue,
    cpuData,
    romData,
    xData,
    push,
    reset
  };
}
