import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getPerformanceReportUrl,
  reportPerformanceMetrics,
  type PerformanceMetrics
} from "@/utils/performance";

const metrics: PerformanceMetrics = {
  fcp: 100,
  lcp: 200,
  cls: 0.01,
  fid: 5,
  tti: 300,
  loadTime: 400,
  navigationTime: 450
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("性能指标上报", () => {
  it("未配置上报地址时不发起请求", () => {
    vi.stubEnv("VITE_PERFORMANCE_REPORT_URL", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect(getPerformanceReportUrl()).toBe("");
    reportPerformanceMetrics(metrics);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("配置上报地址时按 POST 提交完整指标", () => {
    vi.stubEnv("VITE_PERFORMANCE_REPORT_URL", "/api/performance/report");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    reportPerformanceMetrics(metrics);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/performance/report");
    expect(options.method).toBe("POST");
    expect(options.keepalive).toBe(true);
    expect(options.headers["Content-Type"]).toBe("application/json");
    const body = JSON.parse(options.body);
    expect(body).toMatchObject(metrics);
    expect(body.timestamp).toBeTypeOf("number");
    expect(body.url).toBeTypeOf("string");
  });

  it("上报地址两端空白不影响使用", () => {
    vi.stubEnv("VITE_PERFORMANCE_REPORT_URL", "  /report  ");
    expect(getPerformanceReportUrl()).toBe("/report");
  });

  it("上报失败不向外抛出异常", async () => {
    vi.stubEnv("VITE_PERFORMANCE_REPORT_URL", "/api/performance/report");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    expect(() => reportPerformanceMetrics(metrics)).not.toThrow();
    await Promise.resolve();
  });
});
