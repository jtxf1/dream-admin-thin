import { reactive } from "vue";
import type { FormRules } from "element-plus";
import { $t, transformI18n } from "@/plugins/i18n";

/** 自定义表单规则校验 */
export const formRules = reactive(<FormRules>{
  bucketName: [
    {
      required: true,
      message: transformI18n($t("pages.sysTools.cos.rules.bucketNameRequired")),
      trigger: "blur"
    }
  ]
});
