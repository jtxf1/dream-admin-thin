import { describe, expect, it } from "vitest";
import { DATE_TIME_FORMAT, formatDateTime, formatTime } from "@/utils/date";

describe("日期格式化工具", () => {
  it("按默认格式输出日期时间", () => {
    expect(DATE_TIME_FORMAT).toBe("YYYY-MM-DD HH:mm:ss");
    expect(formatDateTime("2026-01-02 03:04:05")).toBe("2026-01-02 03:04:05");
    expect(formatDateTime(new Date(2026, 0, 2, 3, 4, 5))).toBe(
      "2026-01-02 03:04:05"
    );
  });

  it("空值返回空字符串", () => {
    expect(formatDateTime()).toBe("");
    expect(formatDateTime(null)).toBe("");
    expect(formatDateTime("")).toBe("");
    expect(formatTime(undefined)).toBe("");
  });

  it("支持自定义格式", () => {
    expect(formatDateTime("2026-01-02 03:04:05", "YYYY-MM-DD")).toBe(
      "2026-01-02"
    );
    expect(formatTime("2026-01-02 03:04:05")).toBe("03:04:05");
    expect(formatTime("2026-01-02 03:04:05", "mm:ss")).toBe("04:05");
  });
});
