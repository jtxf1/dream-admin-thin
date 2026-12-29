/** 操作按钮禁用判定：支持以函数按选中数量/行数据动态决定 */
export function isActionDisabled(
  action: { disabled?: (arg: any) => boolean },
  arg: any
): boolean {
  return typeof action.disabled === "function" ? action.disabled(arg) : false;
}

/** 操作确认文案：优先操作自带 confirmMessage，否则回退到通用文案 */
export function resolveConfirmMessage(
  action: { label: string; confirmMessage?: (arg: any) => string },
  arg: any,
  t: (key: string, options?: any) => string
): string {
  return typeof action.confirmMessage === "function"
    ? action.confirmMessage(arg)
    : t("common.confirmAction", { action: action.label });
}
