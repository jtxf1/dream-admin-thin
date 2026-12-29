/**
 * 加载能力的职责边界（避免重复造轮子）：
 * - `withLoading` / `withApiLoading`（本文件）：函数级包装，把任意异步操作纳入加载状态；
 * - `store/modules/loading`：全局/局部/全屏加载状态的事实来源；
 * - `ReGlobalLoading`：订阅 store 的全屏遮罩，全局挂载一次；
 * - `ReLoading`：纯展示组件，用于页面内的局部加载占位。
 * 需要状态驱动时用前两者，仅需要展示时用 `ReLoading`。
 */
import { useLoadingStore } from "@/store/modules/loading";
import { Logger } from "@/utils/http/modules/logger";

/**
 * 处理异步操作的加载状态
 * @param fn 异步函数
 * @param options 配置选项
 * @returns 异步函数的返回值
 */
export async function withLoading<T>(
  fn: () => Promise<T>,
  options: {
    // 加载类型：global | local | fullscreen
    type?: "global" | "local" | "fullscreen";
    // 局部加载的key
    key?: string;
    // 加载文本
    text?: string;
    // 错误处理函数
    onError?: (error: any) => void;
  } = {}
): Promise<T> {
  const { type = "global", key } = options;
  const loadingStore = useLoadingStore();

  try {
    // 设置加载状态
    if (type === "global") {
      loadingStore.setGlobalLoading(true);
    } else if (type === "local" && key) {
      loadingStore.setLocalLoading(key, true);
    } else if (type === "fullscreen") {
      loadingStore.setFullscreenLoading(true);
    }

    // 执行异步函数
    const result = await fn();

    // 清除加载状态
    if (type === "global") {
      loadingStore.setGlobalLoading(false);
    } else if (type === "local" && key) {
      loadingStore.clearLocalLoading(key);
    } else if (type === "fullscreen") {
      loadingStore.setFullscreenLoading(false);
    }

    return result;
  } catch (error) {
    // 清除加载状态
    if (type === "global") {
      loadingStore.setGlobalLoading(false);
    } else if (type === "local" && key) {
      loadingStore.clearLocalLoading(key);
    } else if (type === "fullscreen") {
      loadingStore.setFullscreenLoading(false);
    }

    // 处理错误
    if (options.onError) {
      options.onError(error);
    }

    throw error;
  }
}

/**
 * 处理API请求的加载状态
 * @param fn API请求函数
 * @param options 配置选项
 * @returns API请求的返回值
 */
export async function withApiLoading<T>(
  fn: () => Promise<T>,
  options: {
    // 加载类型：global | local | fullscreen
    type?: "global" | "local" | "fullscreen";
    // 局部加载的key
    key?: string;
    // 加载文本
    text?: string;
    // 错误处理函数
    onError?: (error: any) => void;
  } = {}
): Promise<T> {
  return withLoading(fn, {
    ...options,
    onError: error => {
      Logger.error("API请求失败:", error);
      if (options.onError) {
        options.onError(error);
      }
    }
  });
}
