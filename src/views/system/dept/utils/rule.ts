import { reactive } from "vue";
import type { FormRules } from "element-plus";
import { isPhone, isEmail } from "@pureadmin/utils";
import { $t, transformI18n } from "@/plugins/i18n";

// 正则表达式定义
const REGEXP_DEPT_NAME = /^[\u4e00-\u9fa5a-zA-Z0-9_]{2,20}$/;

/** 自定义表单规则校验 */
export const formRules = reactive(<FormRules>{
  name: [
    {
      required: true,
      message: transformI18n($t("pages.system.dept.rules.nameRequired")),
      trigger: "blur"
    },
    {
      validator: (rule, value, callback) => {
        if (!REGEXP_DEPT_NAME.test(value)) {
          callback(
            new Error(transformI18n($t("pages.system.dept.rules.nameLength")))
          );
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ],
  phone: [
    {
      validator: (rule, value, callback) => {
        if (value === "") {
          callback();
        } else if (!isPhone(value)) {
          callback(
            new Error(transformI18n($t("pages.system.dept.rules.phoneFormat")))
          );
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ],
  email: [
    {
      validator: (rule, value, callback) => {
        if (value === "") {
          callback();
        } else if (!isEmail(value)) {
          callback(
            new Error(transformI18n($t("pages.system.dept.rules.emailFormat")))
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
      message: transformI18n($t("pages.system.dept.rules.nameRequired")),
      trigger: "input"
    },
    {
      validator: (rule, value, callback) => {
        if (!REGEXP_DEPT_NAME.test(value)) {
          callback(
            new Error(transformI18n($t("pages.system.dept.rules.nameLength")))
          );
        } else {
          callback();
        }
      },
      trigger: "input"
    }
  ],
  phone: [
    {
      validator: (rule, value, callback) => {
        if (value === "") {
          callback();
        } else if (!isPhone(value)) {
          callback(
            new Error(transformI18n($t("pages.system.dept.rules.phoneFormat")))
          );
        } else {
          callback();
        }
      },
      trigger: "input"
    }
  ],
  email: [
    {
      validator: (rule, value, callback) => {
        if (value === "") {
          callback();
        } else if (!isEmail(value)) {
          callback(
            new Error(transformI18n($t("pages.system.dept.rules.emailFormat")))
          );
        } else {
          callback();
        }
      },
      trigger: "input"
    }
  ]
});
