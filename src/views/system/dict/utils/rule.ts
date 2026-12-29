import { reactive } from "vue";
import type { FormRules } from "element-plus";
import { $t, transformI18n } from "@/plugins/i18n";
import { requiredRule } from "@/utils/formRules";

/** 自定义表单规则校验 */
export const formRules = reactive(<FormRules>{
  name: [
    requiredRule(transformI18n($t("pages.system.dict.rules.nameRequired")))
  ],
  queryTypeOptions: [
    {
      key: "name",
      display_name: transformI18n($t("pages.system.dict.fields.name"))
    }
  ]
});

export const formRules1 = reactive(<FormRules>{
  label: [
    requiredRule(transformI18n($t("pages.system.dict.rules.labelRequired")))
  ],
  value: [
    requiredRule(transformI18n($t("pages.system.dict.rules.valueRequired")))
  ],
  dictSort: [
    requiredRule(transformI18n($t("pages.system.dict.rules.dictSortRequired")))
  ]
});
