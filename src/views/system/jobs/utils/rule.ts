import { reactive } from "vue";
import type { FormRules } from "element-plus";
import { $t, transformI18n } from "@/plugins/i18n";

/** 自定义表单规则校验 */
export const formRules = reactive(<FormRules>{
  jobName: [
    {
      required: true,
      message: transformI18n($t("pages.system.jobs.rules.jobNameRequired")),
      trigger: "blur"
    }
  ],
  description: [
    {
      required: true,
      message: transformI18n($t("pages.system.jobs.rules.descriptionRequired")),
      trigger: "blur"
    }
  ],
  beanName: [
    {
      required: true,
      message: transformI18n($t("pages.system.jobs.rules.beanNameRequired")),
      trigger: "blur"
    }
  ],
  methodName: [
    {
      required: true,
      message: transformI18n($t("pages.system.jobs.rules.methodNameRequired")),
      trigger: "blur"
    }
  ],
  cronExpression: [
    {
      required: true,
      message: transformI18n(
        $t("pages.system.jobs.rules.cronExpressionRequired")
      ),
      trigger: "blur"
    }
  ],
  personInCharge: [
    {
      required: true,
      message: transformI18n(
        $t("pages.system.jobs.rules.personInChargeRequired")
      ),
      trigger: "blur"
    }
  ]
});
