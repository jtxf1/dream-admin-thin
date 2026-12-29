import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorMonitor, getErrorReportUrl } from "@/utils/errorHandling/monitor";
import {
  ErrorLevel,
  ErrorType,
  type StandardError
} from "@/utils/errorHandling/types";

function makeError(code: string): StandardError {
  return {
    id: `err-${code}`,
    type: ErrorType.SERVER_ERROR,
    code,
    message: "boom",
    level: ErrorLevel.ERROR,
    timestamp: Date.now()
  };
}

let monitor: ErrorMonitor;

beforeEach(() => {
  monitor = ErrorMonitor.getInstance();
  monitor.dispose();
  vi.spyOn(console, "debug").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  monitor.dispose();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("错误统计上报", () => {
  it("未配置上报地址时不发请求，并清空聚合数据", async () => {
    vi.stubEnv("VITE_ERROR_REPORT_URL", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    monitor.recordError(makeError("E1"));

    expect(getErrorReportUrl()).toBe("");
    await monitor.flush();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(monitor.getErrorStats()).toHaveLength(0);
  });

  it("配置上报地址时 POST 提交聚合统计，成功后清空", async () => {
    vi.stubEnv("VITE_ERROR_REPORT_URL", "  /api/error/report  ");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    monitor.recordError(makeError("E1"));
    monitor.recordError(makeError("E1"));
    monitor.recordError(makeError("E2"));

    expect(getErrorReportUrl()).toBe("/api/error/report");
    await monitor.flush();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/error/report");
    expect(options.method).toBe("POST");
    expect(options.keepalive).toBe(true);
    const body = JSON.parse(options.body);
    expect(body.errors).toHaveLength(2);
    expect(body.errors[0]).toMatchObject({
      type: ErrorType.SERVER_ERROR,
      code: "E1",
      count: 2
    });
    expect(body.timestamp).toBeTypeOf("number");
    expect(monitor.getErrorStats()).toHaveLength(0);
  });

  it("上报失败保留数据并安排退避重试", async () => {
    vi.useFakeTimers();
    vi.stubEnv("VITE_ERROR_REPORT_URL", "/api/error/report");
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    monitor.recordError(makeError("E1"));

    await monitor.flush();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    // 失败不清空，数据仍可查询
    expect(monitor.getErrorStats()).toHaveLength(1);

    await vi.advanceTimersByTimeAsync(60000);
    await Promise.resolve();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(monitor.getErrorStats()).toHaveLength(0);
  });

  it("上报期间新增的错误保留到下一轮", async () => {
    vi.stubEnv("VITE_ERROR_REPORT_URL", "/api/error/report");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    monitor.recordError(makeError("E1"));

    const flushing = monitor.flush();
    // 模拟上报期间又发生一次同类错误
    monitor.recordError(makeError("E1"));
    await flushing;

    expect(monitor.getErrorStats()).toHaveLength(1);
    expect(monitor.getErrorStats()[0].count).toBe(1);
  });

  it("getErrorTrends 按发生次数降序汇总", () => {
    monitor.recordError(makeError("E1"));
    monitor.recordError(makeError("E1"));
    monitor.recordError(makeError("E2"));

    const trends = monitor.getErrorTrends();
    expect(trends.trends.map(item => item.code)).toEqual(["E1", "E2"]);
    expect(trends.summary.totalErrors).toBe(2);
    expect(trends.summary.totalOccurrences).toBe(3);
    expect(trends.summary.mostFrequentError?.code).toBe("E1");
  });
});
