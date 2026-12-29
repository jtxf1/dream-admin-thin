import type { StandardError, ErrorMonitorData, ErrorType } from "./types";
import {
  ERROR_MONITOR_FLUSH_INTERVAL,
  ERROR_MONITOR_MAX_ERRORS,
  ERROR_REPORT_MAX_RETRY_INTERVAL,
  ERROR_REPORT_RETRY_BASE_INTERVAL
} from "@/config/constants";
import { Logger } from "@/utils/http/modules/logger";

/** 错误趋势数据结构 */
export interface IErrorTrends {
  /** 按发生次数降序的各类型汇总 */
  trends: Array<{
    type: ErrorType;
    code: string | number;
    count: number;
    lastOccurrence: number;
  }>;
  summary: {
    totalErrors: number;
    totalOccurrences: number;
    mostFrequentError: ErrorMonitorData | null;
  };
}

/**
 * 获取错误统计上报地址
 * 未配置 `VITE_ERROR_REPORT_URL` 时返回空串，不发起任何请求
 */
export function getErrorReportUrl(): string {
  return (import.meta.env.VITE_ERROR_REPORT_URL ?? "").trim();
}

/**
 * 错误监控类
 * 按 `type:code` 聚合错误，并定期把聚合统计上报到配置端点。
 * 上报仅包含聚合计数与首末发生时间，不携带请求体等上下文，避免敏感信息外泄。
 */
export class ErrorMonitor {
  private static instance: ErrorMonitor;
  private errorData: Map<string, ErrorMonitorData> = new Map();
  private maxErrors = ERROR_MONITOR_MAX_ERRORS;
  private flushInterval = ERROR_MONITOR_FLUSH_INTERVAL;
  private flushTimer: number | null = null;
  private retryTimer: number | null = null;
  private retryCount = 0;
  /** 防止定时器与手动调用并发上报 */
  private flushing = false;

  /** 获取单例实例；dispose 后再次获取时恢复定时器 */
  public static getInstance(): ErrorMonitor {
    if (!ErrorMonitor.instance) {
      ErrorMonitor.instance = new ErrorMonitor();
    } else if (ErrorMonitor.instance.flushTimer === null) {
      ErrorMonitor.instance.startFlushTimer();
    }
    return ErrorMonitor.instance;
  }

  private constructor() {
    this.startFlushTimer();
  }

  /** 启动定期上报定时器 */
  private startFlushTimer(): void {
    this.flushTimer = window.setInterval(() => {
      void this.flush();
    }, this.flushInterval);
  }

  /** 记录错误 */
  public recordError(error: StandardError): void {
    const key = `${error.type}:${error.code}`;
    const now = Date.now();

    if (this.errorData.has(key)) {
      const existingData = this.errorData.get(key)!;
      existingData.count += 1;
      existingData.lastOccurrence = now;
    } else {
      this.errorData.set(key, {
        type: error.type,
        code: error.code,
        count: 1,
        firstOccurrence: now,
        lastOccurrence: now
      });
    }

    if (this.errorData.size > this.maxErrors) {
      this.trimErrorData();
    }
  }

  /** 清理错误数据：按最近发生时间排序，保留最近的错误 */
  private trimErrorData(): void {
    const sortedErrors = Array.from(this.errorData.entries()).sort(
      (a, b) => b[1].lastOccurrence - a[1].lastOccurrence
    );
    const trimmedErrors = sortedErrors.slice(0, this.maxErrors);
    this.errorData.clear();
    trimmedErrors.forEach(([key, data]) => {
      this.errorData.set(key, data);
    });
  }

  /**
   * 上报聚合后的错误统计
   * 仅在上报成功后清理已上报的数据；失败保留数据并按退避策略重试，避免静默丢数据。
   */
  public async flush(): Promise<void> {
    if (this.flushing || this.errorData.size === 0) return;

    const url = getErrorReportUrl();
    if (!url) {
      // 未配置端点时不假装已上报；仅开发环境可观察，随后丢弃以免无限占用内存
      if (import.meta.env.DEV) {
        Logger.info(
          "[错误监控] 未配置上报地址，丢弃聚合统计:",
          Array.from(this.errorData.values())
        );
      }
      this.errorData.clear();
      return;
    }

    // 浅拷贝快照：聚合项是可变对象，避免上报期间的新增错误改写待上报数据
    const snapshot = Array.from(this.errorData.values(), item => ({ ...item }));
    this.flushing = true;
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          errors: snapshot,
          url: window.location.href,
          timestamp: Date.now()
        }),
        keepalive: true
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      // 只清理已成功上报的部分；上报期间新增/累加的错误留到下一轮
      snapshot.forEach(item => {
        const key = `${item.type}:${item.code}`;
        const current = this.errorData.get(key);
        if (!current) return;
        if (current.count <= item.count) {
          this.errorData.delete(key);
        } else {
          current.count -= item.count;
          current.firstOccurrence = item.lastOccurrence;
        }
      });
      this.retryCount = 0;
      if (this.retryTimer !== null) {
        clearTimeout(this.retryTimer);
        this.retryTimer = null;
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        Logger.warn("错误统计上报失败，数据已保留待重试:", error);
      }
      this.scheduleRetry();
    } finally {
      this.flushing = false;
    }
  }

  /** 上报失败后按指数退避安排重试 */
  private scheduleRetry(): void {
    if (this.retryTimer !== null) return;
    this.retryCount += 1;
    const delay = Math.min(
      ERROR_REPORT_RETRY_BASE_INTERVAL * 2 ** (this.retryCount - 1),
      ERROR_REPORT_MAX_RETRY_INTERVAL
    );
    this.retryTimer = window.setTimeout(() => {
      this.retryTimer = null;
      void this.flush();
    }, delay);
  }

  /** 获取错误统计数据 */
  public getErrorStats(): ErrorMonitorData[] {
    return Array.from(this.errorData.values());
  }

  /** 获取错误趋势数据：按类型汇总发生次数 */
  public getErrorTrends(): IErrorTrends {
    const trends = Array.from(this.errorData.values())
      .map(({ type, code, count, lastOccurrence }) => ({
        type,
        code,
        count,
        lastOccurrence
      }))
      .sort((a, b) => b.count - a.count);
    return {
      trends,
      summary: {
        totalErrors: this.errorData.size,
        totalOccurrences: trends.reduce((sum, item) => sum + item.count, 0),
        mostFrequentError: this.getMostFrequentError()
      }
    };
  }

  /** 获取最频繁的错误 */
  private getMostFrequentError(): ErrorMonitorData | null {
    if (this.errorData.size === 0) return null;

    let mostFrequent: ErrorMonitorData | null = null;
    let maxCount = 0;
    this.errorData.forEach(data => {
      if (data.count > maxCount) {
        maxCount = data.count;
        mostFrequent = data;
      }
    });
    return mostFrequent;
  }

  /** 清理资源 */
  public dispose(): void {
    if (this.flushTimer !== null) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
    if (this.retryTimer !== null) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
    this.flushing = false;
    this.retryCount = 0;
    this.errorData.clear();
  }
}

/** 错误上报函数 */
export function reportError(error: StandardError): void {
  ErrorMonitor.getInstance().recordError(error);
}

export default {
  ErrorMonitor,
  reportError
};
