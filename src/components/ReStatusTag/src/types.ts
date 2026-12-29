export type StatusTagType =
  "primary" | "success" | "info" | "warning" | "danger";

export type StatusTagEffect = "dark" | "light" | "plain";

export type StatusTagSize = "large" | "default" | "small";

export type StatusTagValue = string | number | boolean;

export interface IStatusTagOption {
  /** 匹配值（严格相等比较） */
  value: StatusTagValue;
  /** 显示文本 */
  label: string;
  /** 标签类型 */
  type?: StatusTagType;
  /** 标签主题 */
  effect?: StatusTagEffect;
  /** 标签尺寸 */
  size?: StatusTagSize;
}

export interface IStatusTagProps {
  /** 当前状态值 */
  value?: StatusTagValue;
  /** 状态映射配置，未命中时使用默认配置或 fallbackLabel */
  options?: IStatusTagOption[];
  /** 内置预设：enabled 对应启用/停用 */
  preset?: "enabled";
  /** 未命中映射时的兜底文本 */
  fallbackLabel?: string;
  /** 默认标签类型，默认 info */
  type?: StatusTagType;
  /** 默认标签主题，默认 light */
  effect?: StatusTagEffect;
  /** 默认标签尺寸 */
  size?: StatusTagSize;
  /** 是否禁用过渡动画，默认 true */
  disableTransitions?: boolean;
}

export interface IResolvedStatusTag {
  label: string;
  type: StatusTagType;
  effect: StatusTagEffect;
  size?: StatusTagSize;
}
