import { reactive } from "vue";
import type { FormRules } from "element-plus";
import { $t, transformI18n } from "@/plugins/i18n";

type RuleCallback = (error?: Error) => void;

const createRequiredRule = (messageKey: string) => ({
  required: true,
  validator: (_rule: unknown, value: unknown, callback: RuleCallback) => {
    if (value === "" || value === null || value === undefined) {
      callback(new Error(transformI18n($t(messageKey))));
    } else {
      callback();
    }
  },
  trigger: "blur"
});

/** 自定义表单规则校验 */
export const formRules = reactive<FormRules>({
  author: [createRequiredRule("pages.monitor.generator.rules.authorRequired")],
  pack: [createRequiredRule("pages.monitor.generator.rules.packRequired")],
  moduleName: [
    createRequiredRule("pages.monitor.generator.rules.packRequired")
  ],
  path: [createRequiredRule("pages.monitor.generator.rules.pathRequired")],
  apiAlias: [
    createRequiredRule("pages.monitor.generator.rules.apiAliasRequired")
  ],
  cover: [createRequiredRule("pages.monitor.generator.rules.coverRequired")]
});
