/** 状态开关切换后的目标值解析结果 */
export interface StatusToggle {
  /** 切换后要提交的目标值 */
  newEnabled: boolean;
  /** 取消/失败时的回滚值 */
  previousEnabled: boolean;
  /** 确认弹窗的动作文案 key */
  actionKey: "common.active" | "common.locked";
}

/**
 * 解析状态开关的切换结果。
 *
 * 表格中的 el-switch 使用 v-model 直接绑定 row.enabled，因此 onChange 触发时
 * row.enabled 已经是切换后的目标值：true=激活、false=锁定。
 * 这里直接采用该值作为提交值与文案依据，并给出回滚值，
 * 避免再次取反导致「激活/锁定」逻辑颠倒。
 */
export function resolveStatusToggle(rowEnabled: boolean): StatusToggle {
  return {
    newEnabled: rowEnabled,
    previousEnabled: !rowEnabled,
    actionKey: rowEnabled ? "common.active" : "common.locked"
  };
}
