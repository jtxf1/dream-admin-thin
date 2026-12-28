import { reactive } from "vue";
import type { FormRules } from "element-plus";
import { $t, transformI18n } from "@/plugins/i18n";

/** 自定义表单规则校验 */
export const formRules = reactive(<FormRules>{
  fromUser: [
    {
      required: true,
      message: transformI18n($t("pages.sysTools.email.rules.fromUserRequired")),
      trigger: "blur"
    }
  ],
  host: [
    {
      required: true,
      message: transformI18n($t("pages.sysTools.email.rules.hostRequired")),
      trigger: "blur"
    }
  ],
  pass: [
    {
      required: true,
      message: transformI18n($t("pages.sysTools.email.rules.passRequired")),
      trigger: "blur"
    }
  ],
  port: [
    {
      required: true,
      message: transformI18n($t("pages.sysTools.email.rules.portRequired")),
      trigger: "blur"
    }
  ],
  user: [
    {
      required: true,
      message: transformI18n($t("pages.sysTools.email.rules.userRequired")),
      trigger: "blur"
    }
  ],
  subject: [
    {
      required: true,
      message: transformI18n($t("pages.sysTools.email.rules.subjectRequired")),
      trigger: "blur"
    }
  ],
  tos: [
    {
      required: true,
      message: transformI18n($t("pages.sysTools.email.rules.tosRequired")),
      trigger: "blur"
    }
  ],
  content: [
    {
      required: true,
      message: transformI18n($t("pages.sysTools.email.rules.contentRequired")),
      trigger: "blur"
    }
  ]
});
