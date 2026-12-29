import { describe, expect, it } from "vitest";
import { useMonitorData } from "@/hooks/useMonitorData";

describe("useMonitorData", () => {
  it("归一化 CPU、内存与 Swap 数值并滚动窗口", () => {
    const { monitor, cpuValue, romValue, swapValue, cpuData, xData, push } =
      useMonitorData({ maxPoints: 2 });

    push({
      cpu: { used: "12.5" },
      memory: { used: "3.5 GiB" },
      swap: { used: "1.5" }
    } as any);
    push({
      cpu: { used: "20" },
      memory: { used: "4 GiB" },
      swap: { used: "2" }
    } as any);
    push({
      cpu: { used: "30" },
      memory: { used: "5 GiB" },
      swap: { used: "3" }
    } as any);

    expect(monitor.cpu?.used).toBe("30");
    expect(cpuValue.value).toBe(30);
    expect(romValue.value).toBe(5);
    expect(swapValue.value).toBe(3);
    expect(cpuData.value).toEqual([20, 30]);
    expect(xData.value.length).toBe(2);
  });

  it("支持按 usageRate 读取 Swap", () => {
    const { swapValue, push } = useMonitorData({ swapField: "usageRate" });

    push({ swap: { usageRate: "8.5", used: "1" } } as any);

    expect(swapValue.value).toBe(8.5);
  });

  it("reset 恢复初始状态", () => {
    const { monitor, cpuValue, cpuData, push, reset } = useMonitorData();

    push({ cpu: { used: "10" } } as any);
    reset();

    expect(monitor.cpu).toBeUndefined();
    expect(cpuValue.value).toBe(0);
    expect(cpuData.value).toEqual([0]);
  });
});
