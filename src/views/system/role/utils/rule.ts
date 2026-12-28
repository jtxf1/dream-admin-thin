import { reactive } from "vue";
import type { FormRules } from "element-plus";
import { $t, transformI18n } from "@/plugins/i18n";

// 正则表达式定义
const REGEXP_ROLE_NAME = /^[\u4e00-\u9fa5a-zA-Z0-9_]{2,20}$/;

/** 自定义表单规则校验 */
export const formRules = reactive(<FormRules>{
  name: [
    {
      required: true,
      message: transformI18n($t("pages.system.role.rules.nameRequired")),
      trigger: "blur"
    },
    {
      validator: (rule, value, callback) => {
        if (!REGEXP_ROLE_NAME.test(value)) {
          callback(
            new Error(transformI18n($t("pages.system.role.rules.nameLength")))
          );
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ]
});

/** 实时验证规则 */
export const formRulesRealTime = reactive(<FormRules>{
  name: [
    {
      required: true,
      message: transformI18n($t("pages.system.role.rules.nameRequired")),
      trigger: "input"
    },
    {
      validator: (rule, value, callback) => {
        if (!REGEXP_ROLE_NAME.test(value)) {
          callback(
            new Error(transformI18n($t("pages.system.role.rules.nameLength")))
          );
        } else {
          callback();
        }
      },
      trigger: "input"
    }
  ]
});
