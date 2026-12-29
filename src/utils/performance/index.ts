/**
 * 性能监控工具
 * 提供页面性能指标的采集和分析功能
 */
import {
  PERFORMANCE_FINAL_COLLECT_DELAY,
  PERFORMANCE_OBSERVE_WINDOW,
  PERFORMANCE_REPORT_INTERVAL
} from "@/config/constants";
import { Logger } from "@/utils/http/modules/logger";

// 性能指标类型定义
export interface PerformanceMetrics {
  /** 首次内容绘制 */
  fcp: number | null;
  /** 最大内容绘制 */
  lcp: number | null;
  /** 累积布局偏移 */
  cls: number | null;
  /** 首次输入延迟 */
  fid: number | null;
  /** 交互时间 */
  tti: number | null;
  /** 总加载时间 */
  loadTime: number | null;
  /** 导航时间 */
  navigationTime: number | null;
}

/**
 * 计算 TTI（Time to Interactive）
 * @returns TTI 值（毫秒）
 */
export function calculateTTI(): number | null {
  if (
    !("performance" in window) ||
    !("getEntriesByType" in window.performance)
  ) {
    return null;
  }

  try {
    // 获取所有性能条目
    const navigationEntries = performance.getEntriesByType("navigation");
    const paintEntries = performance.getEntriesByType("paint");
    const longTasks = performance.getEntriesByType("longtask") || [];

    if (navigationEntries.length === 0) {
      return null;
    }

    const navigationEntry = navigationEntries[0] as PerformanceNavigationTiming;
    const fcpEntry = paintEntries.find(
      entry => entry.name === "first-contentful-paint"
    );

    if (!fcpEntry) {
      return null;
    }

    const fcpTime = fcpEntry.startTime;
    const loadEventEnd = navigationEntry.loadEventEnd || performance.now();

    // 过滤出 FCP 之后的长任务
    const longTasksAfterFCP = longTasks.filter(
      task => task.startTime >= fcpTime && task.duration >= 50
    );

    // 按开始时间排序
    longTasksAfterFCP.sort((a, b) => a.startTime - b.startTime);

    // 查找 5 秒安静期
    let tti = fcpTime;
    const quietPeriodDuration = 5000; // 5 秒安静期

    if (longTasksAfterFCP.length === 0) {
      // 如果没有长任务，TTI 就是 FCP
      return Math.round(tti);
    }

    // 从最后一个长任务开始向前查找
    for (let i = longTasksAfterFCP.length - 1; i >= 0; i--) {
      const task = longTasksAfterFCP[i];
      const taskEnd = task.startTime + task.duration;

      // 检查从当前任务结束到下一个任务开始是否有 5 秒安静期
      if (i === longTasksAfterFCP.length - 1) {
        // 最后一个任务，检查到 loadEventEnd
        if (loadEventEnd - taskEnd >= quietPeriodDuration) {
          tti = taskEnd;
          break;
        }
      } else {
        // 中间任务，检查到下一个任务开始
        const nextTask = longTasksAfterFCP[i + 1];
        if (nextTask.startTime - taskEnd >= quietPeriodDuration) {
          tti = taskEnd;
          break;
        }
      }
    }

    // 如果没有找到 5 秒安静期，使用 loadEventEnd
    if (tti === fcpTime && longTasksAfterFCP.length > 0) {
      tti = loadEventEnd;
    }

    return Math.round(tti);
  } catch (error) {
    Logger.error("TTI 计算错误:", error);
    return null;
  }
}

/**
 * 收集性能指标
 * @returns 性能指标对象
 */
export function collectPerformanceMetrics(): PerformanceMetrics {
  const metrics: PerformanceMetrics = {
    fcp: null,
    lcp: null,
    cls: null,
    fid: null,
    tti: null,
    loadTime: null,
    navigationTime: null
  };

  if (!("performance" in window)) {
    return metrics;
  }

  try {
    // 计算 TTI
    metrics.tti = calculateTTI();

    // 获取导航时间
    const navigationEntries = performance.getEntriesByType("navigation");
    if (navigationEntries.length > 0) {
      const navEntry = navigationEntries[0] as PerformanceNavigationTiming;
      metrics.navigationTime = Math.round(navEntry.duration);
      metrics.loadTime = navEntry.loadEventEnd
        ? Math.round(navEntry.loadEventEnd - navEntry.startTime)
        : null;
    }

    // 获取绘制指标
    const paintEntries = performance.getEntriesByType("paint");
    paintEntries.forEach(entry => {
      if (entry.name === "first-contentful-paint") {
        metrics.fcp = Math.round(entry.startTime);
      }
    });

    // 尝试获取 LCP
    if ("getEntriesByType" in performance) {
      const lcpEntries = performance.getEntriesByType(
        "largest-contentful-paint"
      );
      if (lcpEntries.length > 0) {
        const lcpEntry = lcpEntries[lcpEntries.length - 1];
        metrics.lcp = Math.round(lcpEntry.startTime);
      }
    }

    // 注：CLS 和 FID 需要使用 PerformanceObserver 监听
    // 这里仅作为示例，实际实现需要在页面加载过程中监听
  } catch (error) {
    Logger.error("性能指标收集错误:", error);
  }

  return metrics;
}

/**
 * 监听性能指标
 * @param callback 回调函数，接收性能指标
 * @returns 释放 Observer / 定时器 / 监听器的清理函数
 */
export function observePerformanceMetrics(
  callback: (metrics: PerformanceMetrics) => void
): () => void {
  const observers: PerformanceObserver[] = [];
  const timers: number[] = [];
  let loadHandler: (() => void) | null = null;
  let disposed = false;

  const notify = (metrics: PerformanceMetrics) => {
    if (!disposed) callback(metrics);
  };
  const track = (observer: PerformanceObserver) => {
    observers.push(observer);
    return observer;
  };
  const scheduleFinalCollect = () => {
    timers.push(
      window.setTimeout(() => {
        notify(collectPerformanceMetrics());
      }, PERFORMANCE_FINAL_COLLECT_DELAY)
    );
  };

  // 初始收集
  notify(collectPerformanceMetrics());

  // 监听 LCP
  if ("PerformanceObserver" in window) {
    try {
      const lcpObserver = track(
        new PerformanceObserver(entries => {
          const lcpEntry =
            entries.getEntries()[entries.getEntries().length - 1];
          const metrics = collectPerformanceMetrics();
          metrics.lcp = Math.round(lcpEntry.startTime);
          notify(metrics);
        })
      );
      lcpObserver.observe({ type: "largest-contentful-paint", buffered: true });
    } catch (error) {
      Logger.error("LCP 监听错误:", error);
    }

    // 监听 CLS
    try {
      let cls = 0;
      const clsObserver = track(
        new PerformanceObserver(entries => {
          entries.getEntries().forEach(entry => {
            const layoutShiftEntry = entry as PerformanceEntry & {
              hadRecentInput: boolean;
              value: number;
            };
            if (!layoutShiftEntry.hadRecentInput) {
              cls += layoutShiftEntry.value;
              const metrics = collectPerformanceMetrics();
              metrics.cls = parseFloat(cls.toFixed(4));
              notify(metrics);
            }
          });
        })
      );
      clsObserver.observe({ type: "layout-shift", buffered: true });
    } catch (error) {
      Logger.error("CLS 监听错误:", error);
    }

    // 监听 FID
    try {
      const fidObserver = track(
        new PerformanceObserver(entries => {
          const fidEntry = entries.getEntries()[0] as PerformanceEntry & {
            processingStart: number;
          };
          const metrics = collectPerformanceMetrics();
          metrics.fid = Math.round(
            fidEntry.processingStart - fidEntry.startTime
          );
          notify(metrics);
        })
      );
      fidObserver.observe({ type: "first-input", buffered: true });
    } catch (error) {
      Logger.error("FID 监听错误:", error);
    }
  }

  // 页面加载完成后再次收集
  if (document.readyState === "loading") {
    loadHandler = scheduleFinalCollect;
    window.addEventListener("load", loadHandler);
  } else {
    scheduleFinalCollect();
  }

  // 采集窗口结束后断开 Observer，避免整个生命周期常驻
  timers.push(window.setTimeout(dispose, PERFORMANCE_OBSERVE_WINDOW));

  function dispose(): void {
    if (disposed) return;
    disposed = true;
    observers.forEach(observer => observer.disconnect());
    observers.length = 0;
    timers.forEach(timer => clearTimeout(timer));
    timers.length = 0;
    if (loadHandler) {
      window.removeEventListener("load", loadHandler);
      loadHandler = null;
    }
  }

  return dispose;
}

/** 性能指标上报的最小间隔由 PERFORMANCE_REPORT_INTERVAL 统一配置 */
let lastReportAt = 0;
let pendingMetrics: PerformanceMetrics | null = null;
let reportTimer: number | null = null;

/**
 * 获取性能指标上报地址
 * 未配置 `VITE_PERFORMANCE_REPORT_URL` 时返回空串，不发起任何请求
 */
export function getPerformanceReportUrl(): string {
  return (import.meta.env.VITE_PERFORMANCE_REPORT_URL ?? "").trim();
}

/**
 * 上报性能指标
 * 通过 `VITE_PERFORMANCE_REPORT_URL` 配置接收端点；未配置时仅在开发环境打印，
 * 不再以 console.log 假装有上报行为。上报失败静默处理，不影响业务流程。
 * @param metrics 性能指标
 */
export function reportPerformanceMetrics(metrics: PerformanceMetrics): void {
  const url = getPerformanceReportUrl();
  if (!url) {
    if (import.meta.env.DEV) {
      Logger.info("[性能监控] 未配置上报地址，跳过上报:", metrics);
    }
    return;
  }

  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...metrics,
      url: window.location.href,
      timestamp: Date.now()
    }),
    keepalive: true
  }).catch(error => {
    if (import.meta.env.DEV) {
      Logger.warn("性能指标上报失败:", error);
    }
  });
}

let monitoringDispose: (() => void) | null = null;

/**
 * 初始化性能监控
 * 采集与上报解耦：Observer 的多次回调先合并为最新指标，再按最小间隔上报。
 * @returns 停止采集与上报的清理函数，可用于 HMR 或测试卸载
 */
export function initPerformanceMonitoring(): () => void {
  // 重复初始化（如 HMR）先释放上一轮，避免 Observer 与定时器叠加
  monitoringDispose?.();

  if (import.meta.env.DEV) {
    Logger.info("[性能监控] 初始化");
  }

  const stopObserve = observePerformanceMetrics(metrics => {
    pendingMetrics = metrics;
    const now = Date.now();
    const elapsed = now - lastReportAt;

    if (elapsed >= PERFORMANCE_REPORT_INTERVAL) {
      lastReportAt = now;
      const current = pendingMetrics;
      pendingMetrics = null;
      reportPerformanceMetrics(current);
    } else if (reportTimer === null) {
      reportTimer = window.setTimeout(() => {
        reportTimer = null;
        if (pendingMetrics) {
          lastReportAt = Date.now();
          const current = pendingMetrics;
          pendingMetrics = null;
          reportPerformanceMetrics(current);
        }
      }, PERFORMANCE_REPORT_INTERVAL - elapsed);
    }
  });

  monitoringDispose = () => {
    stopObserve();
    if (reportTimer !== null) {
      clearTimeout(reportTimer);
      reportTimer = null;
    }
    pendingMetrics = null;
    lastReportAt = 0;
    monitoringDispose = null;
  };
  return monitoringDispose;
}
