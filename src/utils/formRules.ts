import type { FormItemRule } from "element-plus";

export type FormRuleTrigger = "blur" | "change" | "input";

/**
 * 生成必填校验规则
 * @param message 校验提示文案
 * @param trigger 触发时机，默认 blur
 */
export function requiredRule(
  message: string,
  trigger: FormRuleTrigger = "blur"
): FormItemRule {
  return {
    required: true,
    message,
    trigger: trigger as FormItemRule["trigger"]
  };
}

/**
 * 生成长度校验规则
 * @param min 最小长度
 * @param max 最大长度
 * @param message 校验提示文案
 * @param trigger 触发时机，默认 blur
 */
export function lengthRule(
  min: number,
  max: number,
  message: string,
  trigger: FormRuleTrigger = "blur"
): FormItemRule {
  return {
    min,
    max,
    message,
    trigger: trigger as FormItemRule["trigger"]
  };
}
