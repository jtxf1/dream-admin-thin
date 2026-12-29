import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { FormRules } from "element-plus";
import { requiredRule } from "@/utils/formRules";

/** 自定义表单规则校验 */
export function useFormRules() {
  const { t } = useI18n();
  return computed<FormRules>(() => ({
    appId: [requiredRule(t("pages.maint.deploy.rules.appRequired"))],
    deployIds: [requiredRule(t("pages.maint.deploy.rules.serverRequired"))]
  }));
}
