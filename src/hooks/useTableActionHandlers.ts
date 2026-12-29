export type TableActionHandler<TPayload = unknown> = (
  payload?: TPayload
) => void | Promise<void>;

/**
 * 表格操作事件分发
 * 将 action 字符串映射到对应回调，避免页面内重复 switch/case
 */
export function useTableActionHandlers<TPayload = unknown>(
  handlers: Record<string, TableActionHandler<TPayload>>
) {
  function handleAction(action: string, payload?: TPayload) {
    return handlers[action]?.(payload);
  }

  return { handleAction };
}
