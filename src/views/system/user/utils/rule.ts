import { reactive } from "vue";
import type { FormRules } from "element-plus";
import { isPhone, isEmail } from "@pureadmin/utils";
import { $t, transformI18n } from "@/plugins/i18n";
import { lengthRule, requiredRule } from "@/utils/formRules";

// 正则表达式定义
const REGEXP_USERNAME = /^[a-zA-Z0-9_]{3,20}$/;
const REGEXP_PASSWORD = /^[0-9a-zA-Z!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]{6,18}$/;
const REGEXP_NICKNAME = /^[\u4e00-\u9fa5a-zA-Z0-9_]{2,20}$/;

/** 自定义表单规则校验 */
export const formRules = reactive(<FormRules>{
  nickName: [
    requiredRule(transformI18n($t("pages.system.user.rules.nickNameRequired"))),
    {
      validator: (rule, value, callback) => {
        if (!REGEXP_NICKNAME.test(value)) {
          callback(
            new Error(
              transformI18n($t("pages.system.user.rules.nickNameInvalid"))
            )
          );
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ],
  username: [
    requiredRule(transformI18n($t("pages.system.user.rules.usernameRequired"))),
    {
      validator: (rule, value, callback) => {
        if (!REGEXP_USERNAME.test(value)) {
          callback(
            new Error(
              transformI18n($t("pages.system.user.rules.usernameInvalid"))
            )
          );
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ],
  password: [
    requiredRule(transformI18n($t("pages.system.user.rules.passwordRequired"))),
    {
      validator: (rule, value, callback) => {
        if (!REGEXP_PASSWORD.test(value)) {
          callback(
            new Error(
              transformI18n($t("pages.system.user.rules.passwordInvalid"))
            )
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
      required: true,
      validator: (rule, value, callback) => {
        if (value === "") {
          callback(
            new Error(
              transformI18n($t("pages.system.user.rules.phoneRequired"))
            )
          );
        } else if (!isPhone(value)) {
          callback(
            new Error(transformI18n($t("pages.system.user.rules.phoneInvalid")))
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
      required: true,
      validator: (rule, value, callback) => {
        if (value === "") {
          callback(
            new Error(
              transformI18n($t("pages.system.user.rules.emailRequired"))
            )
          );
        } else if (!isEmail(value)) {
          callback(
            new Error(transformI18n($t("pages.system.user.rules.emailInvalid")))
          );
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ],
  parentId: [
    requiredRule(transformI18n($t("pages.system.user.rules.deptRequired")))
  ],
  roleOptionsId: [
    requiredRule(transformI18n($t("pages.system.user.rules.roleRequired")))
  ],
  jobOptionsId: [
    requiredRule(transformI18n($t("pages.system.user.rules.jobRequired")))
  ]
});

/** 自定义修改密码规则校验 */
export const formRulesPwd = reactive(<FormRules>{
  oldPwd: [
    requiredRule(
      transformI18n($t("pages.system.user.rules.oldPasswordRequired"))
    )
  ],
  newPwd: [
    {
      required: true,
      validator: (rule, value, callback) => {
        if (value === "") {
          callback(
            new Error(
              transformI18n($t("pages.system.user.rules.newPasswordRequired"))
            )
          );
        } else if (!REGEXP_PASSWORD.test(value)) {
          callback(
            new Error(
              transformI18n($t("pages.system.user.rules.passwordInvalid"))
            )
          );
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ],
  newPwdCop: [
    {
      required: true,
      validator: (rule, value, callback, form) => {
        if (value === "") {
          callback(
            new Error(
              transformI18n(
                $t("pages.system.user.rules.confirmPasswordRequired")
              )
            )
          );
        } else if (value !== form.newPwd) {
          callback(
            new Error(
              transformI18n($t("pages.system.user.rules.passwordNotMatch"))
            )
          );
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ]
});

/** 自定义修改邮箱规则校验 */
export function formRulesEmail(emailButton) {
  return {
    email: [
      {
        required: true,
        validator: (rule, value, callback) => {
          if (value === "") {
            emailButton.value = true;
            callback(
              new Error(
                transformI18n($t("pages.system.user.rules.emailRequired"))
              )
            );
          } else if (!isEmail(value)) {
            emailButton.value = true;
            callback(
              new Error(
                transformI18n($t("pages.system.user.rules.emailInvalid"))
              )
            );
          } else {
            emailButton.value = false; // 格式正确，启用按钮
            callback();
          }
        },
        trigger: "blur"
      }
    ],
    code: [
      requiredRule(transformI18n($t("pages.system.user.rules.codeRequired"))),
      lengthRule(6, 6, transformI18n($t("pages.system.user.rules.codeLength")))
    ],
    pwd: [
      requiredRule(
        transformI18n($t("pages.system.user.rules.passwordRequired"))
      ),
      lengthRule(
        6,
        18,
        transformI18n($t("pages.system.user.rules.passwordLength"))
      )
    ]
  };
}

/** 实时验证规则 */
export const formRulesRealTime = reactive(<FormRules>{
  nickName: [
    requiredRule(
      transformI18n($t("pages.system.user.rules.nickNameRequired")),
      "input"
    ),
    {
      validator: (rule, value, callback) => {
        if (!REGEXP_NICKNAME.test(value)) {
          callback(
            new Error(
              transformI18n($t("pages.system.user.rules.nickNameInvalid"))
            )
          );
        } else {
          callback();
        }
      },
      trigger: "input"
    }
  ],
  username: [
    requiredRule(
      transformI18n($t("pages.system.user.rules.usernameRequired")),
      "input"
    ),
    {
      validator: (rule, value, callback) => {
        if (!REGEXP_USERNAME.test(value)) {
          callback(
            new Error(
              transformI18n($t("pages.system.user.rules.usernameInvalid"))
            )
          );
        } else {
          callback();
        }
      },
      trigger: "input"
    }
  ],
  password: [
    requiredRule(
      transformI18n($t("pages.system.user.rules.passwordRequired")),
      "input"
    ),
    {
      validator: (rule, value, callback) => {
        if (!REGEXP_PASSWORD.test(value)) {
          callback(
            new Error(
              transformI18n($t("pages.system.user.rules.passwordInvalid"))
            )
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
      required: true,
      validator: (rule, value, callback) => {
        if (value === "") {
          callback(
            new Error(
              transformI18n($t("pages.system.user.rules.phoneRequired"))
            )
          );
        } else if (!isPhone(value)) {
          callback(
            new Error(transformI18n($t("pages.system.user.rules.phoneInvalid")))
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
      required: true,
      validator: (rule, value, callback) => {
        if (value === "") {
          callback(
            new Error(
              transformI18n($t("pages.system.user.rules.emailRequired"))
            )
          );
        } else if (!isEmail(value)) {
          callback(
            new Error(transformI18n($t("pages.system.user.rules.emailInvalid")))
          );
        } else {
          callback();
        }
      },
      trigger: "input"
    }
  ]
});

/** 修改密码实时验证规则 */
export const formRulesPwdRealTime = reactive(<FormRules>{
  oldPwd: [
    requiredRule(
      transformI18n($t("pages.system.user.rules.oldPasswordRequired")),
      "input"
    )
  ],
  newPwd: [
    {
      required: true,
      validator: (rule, value, callback) => {
        if (value === "") {
          callback(
            new Error(
              transformI18n($t("pages.system.user.rules.newPasswordRequired"))
            )
          );
        } else if (!REGEXP_PASSWORD.test(value)) {
          callback(
            new Error(
              transformI18n($t("pages.system.user.rules.passwordInvalid"))
            )
          );
        } else {
          callback();
        }
      },
      trigger: "input"
    }
  ],
  newPwdCop: [
    {
      required: true,
      validator: (rule, value, callback, form) => {
        if (value === "") {
          callback(
            new Error(
              transformI18n(
                $t("pages.system.user.rules.confirmPasswordRequired")
              )
            )
          );
        } else if (form.newPwd !== value) {
          callback(
            new Error(
              transformI18n($t("pages.system.user.rules.passwordNotMatch"))
            )
          );
        } else {
          callback();
        }
      },
      trigger: "input"
    }
  ]
});
