import type {
  IResolvedStatusTag,
  IStatusTagOption,
  StatusTagValue
} from "./types";

/**
 * 根据状态值解析标签展示配置
 * @param value 当前状态值
 * @param options 状态映射选项
 * @param defaults 未命中时的默认配置
 * @returns 解析后的标签展示配置
 */
export function resolveStatusTag(
  value: StatusTagValue | undefined,
  options: IStatusTagOption[],
  defaults: IResolvedStatusTag
): IResolvedStatusTag {
  const matched = options.find(option => Object.is(option.value, value));
  if (!matched) return defaults;
  return {
    label: matched.label,
    type: matched.type ?? defaults.type,
    effect: matched.effect ?? defaults.effect,
    size: matched.size ?? defaults.size
  };
}
