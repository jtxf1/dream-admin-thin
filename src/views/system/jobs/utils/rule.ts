import { reactive } from "vue";
import type { FormRules } from "element-plus";
import { $t, transformI18n } from "@/plugins/i18n";
import { requiredRule } from "@/utils/formRules";

/** 自定义表单规则校验 */
export const formRules = reactive(<FormRules>{
  jobName: [
    requiredRule(transformI18n($t("pages.system.jobs.rules.jobNameRequired")))
  ],
  description: [
    requiredRule(
      transformI18n($t("pages.system.jobs.rules.descriptionRequired"))
    )
  ],
  beanName: [
    requiredRule(transformI18n($t("pages.system.jobs.rules.beanNameRequired")))
  ],
  methodName: [
    requiredRule(
      transformI18n($t("pages.system.jobs.rules.methodNameRequired"))
    )
  ],
  cronExpression: [
    requiredRule(
      transformI18n($t("pages.system.jobs.rules.cronExpressionRequired"))
    )
  ],
  personInCharge: [
    requiredRule(
      transformI18n($t("pages.system.jobs.rules.personInChargeRequired"))
    )
  ]
});
