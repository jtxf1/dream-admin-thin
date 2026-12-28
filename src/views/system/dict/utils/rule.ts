import { reactive } from "vue";
import type { FormRules } from "element-plus";
import { $t, transformI18n } from "@/plugins/i18n";

/** 自定义表单规则校验 */
export const formRules = reactive(<FormRules>{
  name: [
    {
      required: true,
      message: transformI18n($t("pages.system.dict.rules.nameRequired")),
      trigger: "blur"
    }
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
    {
      required: true,
      message: transformI18n($t("pages.system.dict.rules.labelRequired")),
      trigger: "blur"
    }
  ],
  value: [
    {
      required: true,
      message: transformI18n($t("pages.system.dict.rules.valueRequired")),
      trigger: "blur"
    }
  ],
  dictSort: [
    {
      required: true,
      message: transformI18n($t("pages.system.dict.rules.dictSortRequired")),
      trigger: "blur"
    }
  ]
});
