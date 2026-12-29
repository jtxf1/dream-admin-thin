/**
 * 防抖请求在等待阶段被取消时抛出的错误。
 * 用于区分「请求尚未发出就被取消」与「请求失败」，上层据此跳过错误提示与错误日志。
 */
export class DebounceCanceledError extends Error {
  constructor(message = "防抖请求已取消") {
    super(message);
    this.name = "DebounceCanceledError";
  }
}

/** 判断错误是否为防抖取消，而非真实请求失败 */
export function isDebounceCanceledError(error: unknown): boolean {
  return error instanceof DebounceCanceledError;
}

/**
 * 防抖函数类型
 */
export type DebounceFunction<T extends (...args: any[]) => any> = {
  (
    ...args: Parameters<T>
  ): ReturnType<T> extends Promise<infer R>
    ? Promise<R>
    : Promise<ReturnType<T>>;
  cancel: () => void;
};

/**
 * 防抖函数
 * @param func - 要执行的函数
 * @param wait - 等待时间（毫秒）
 * @returns 防抖处理后的函数
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number = 300
): DebounceFunction<T> {
  let timeout: NodeJS.Timeout | null = null;
  /** 等待阶段的 Promise 的 reject；取消时必须结束它，避免调用方永久挂起 */
  let pendingReject: ((reason: unknown) => void) | null = null;

  /**
   * 结束当前等待阶段：清理定时器并以明确的取消原因结束待决 Promise。
   * 重复调用防抖函数与显式 cancel 走同一套语义。
   */
  const cancelPending = (): void => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
    if (pendingReject) {
      const reject = pendingReject;
      pendingReject = null;
      reject(new DebounceCanceledError());
    }
  };

  const debounced = (...args: Parameters<T>): any => {
    cancelPending();
    return new Promise((resolve, reject) => {
      pendingReject = reject;
      timeout = setTimeout(async () => {
        // 回调已开始执行，请求即将发出，此后不再受 cancel 影响
        timeout = null;
        pendingReject = null;
        try {
          resolve(await func(...args));
        } catch (error) {
          reject(error);
        }
      }, wait);
    });
  };

  debounced.cancel = cancelPending;

  return debounced as DebounceFunction<T>;
}
