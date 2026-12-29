import { reactive } from "vue";
import type { FormRules } from "element-plus";
import { $t, transformI18n } from "@/plugins/i18n";
import { requiredRule } from "@/utils/formRules";

/** 自定义表单规则校验 */
export const formRules = reactive(<FormRules>{
  title: [
    requiredRule(transformI18n($t("pages.system.menu.rules.titleRequired")))
  ],
  name: [
    requiredRule(transformI18n($t("pages.system.menu.rules.nameRequired")))
  ],
  path: [
    requiredRule(transformI18n($t("pages.system.menu.rules.pathRequired")))
  ]
});
