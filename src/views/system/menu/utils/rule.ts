import { reactive } from "vue";
import type { FormRules } from "element-plus";
import { $t, transformI18n } from "@/plugins/i18n";

/** 自定义表单规则校验 */
export const formRules = reactive(<FormRules>{
  title: [
    {
      required: true,
      message: transformI18n($t("pages.system.menu.rules.titleRequired")),
      trigger: "blur"
    }
  ],
  name: [
    {
      required: true,
      message: transformI18n($t("pages.system.menu.rules.nameRequired")),
      trigger: "blur"
    }
  ],
  path: [
    {
      required: true,
      message: transformI18n($t("pages.system.menu.rules.pathRequired")),
      trigger: "blur"
    }
  ]
});
