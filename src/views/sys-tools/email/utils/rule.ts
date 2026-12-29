import { reactive } from "vue";
import type { FormRules } from "element-plus";
import { $t, transformI18n } from "@/plugins/i18n";
import { requiredRule } from "@/utils/formRules";

/** 自定义表单规则校验 */
export const formRules = reactive(<FormRules>{
  fromUser: [
    requiredRule(
      transformI18n($t("pages.sysTools.email.rules.fromUserRequired"))
    )
  ],
  host: [
    requiredRule(transformI18n($t("pages.sysTools.email.rules.hostRequired")))
  ],
  pass: [
    requiredRule(transformI18n($t("pages.sysTools.email.rules.passRequired")))
  ],
  port: [
    requiredRule(transformI18n($t("pages.sysTools.email.rules.portRequired")))
  ],
  user: [
    requiredRule(transformI18n($t("pages.sysTools.email.rules.userRequired")))
  ],
  subject: [
    requiredRule(
      transformI18n($t("pages.sysTools.email.rules.subjectRequired"))
    )
  ],
  tos: [
    requiredRule(transformI18n($t("pages.sysTools.email.rules.tosRequired")))
  ],
  content: [
    requiredRule(
      transformI18n($t("pages.sysTools.email.rules.contentRequired"))
    )
  ]
});
