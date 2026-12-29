/**
 * 全局可调参数常量（按域分组）。
 * 调整这些值会改变运行时行为，请同步更新相关测试与文档。
 */

/** 表格自适应与高度优化（单位：px / ms） */
export const TABLE_ADAPTIVE_OFFSET_BOTTOM = 108;
export const TABLE_HEIGHT_SAFE_MARGIN = 20;
export const TABLE_HEIGHT_MIN = 200;
export const TABLE_HEIGHT_CHANGE_THRESHOLD = 10;
export const TABLE_HEIGHT_RESIZE_DEBOUNCE = 100;

/** 图标选择器分页 */
export const ICON_SELECT_PAGE_SIZE = 35;

/** HTTP 请求防抖（毫秒） */
export const REQUEST_DEBOUNCE_WAIT = 500;

/** 错误监控与上报（毫秒 / 条数） */
export const ERROR_MONITOR_MAX_ERRORS = 1000;
export const ERROR_MONITOR_FLUSH_INTERVAL = 60_000;
export const ERROR_REPORT_RETRY_BASE_INTERVAL = 60_000;
export const ERROR_REPORT_MAX_RETRY_INTERVAL = 300_000;

/** 性能监控（毫秒） */
export const PERFORMANCE_REPORT_INTERVAL = 30_000;
export const PERFORMANCE_FINAL_COLLECT_DELAY = 1_000;
/** 采集窗口结束后断开 Observer，避免常驻开销 */
export const PERFORMANCE_OBSERVE_WINDOW = 30_000;
