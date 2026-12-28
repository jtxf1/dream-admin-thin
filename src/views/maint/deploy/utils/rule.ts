import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { FormRules } from "element-plus";

/** 自定义表单规则校验 */
export function useFormRules() {
  const { t } = useI18n();
  return computed<FormRules>(() => ({
    appId: [
      {
        required: true,
        message: t("pages.maint.deploy.rules.appRequired"),
        trigger: "blur"
      }
    ],
    deployIds: [
      {
        required: true,
        message: t("pages.maint.deploy.rules.serverRequired"),
        trigger: "blur"
      }
    ]
  }));
}
