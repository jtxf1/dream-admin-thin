import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { FormRules } from "element-plus";
import { requiredRule } from "@/utils/formRules";

/** 自定义表单规则校验 */
export function useFormRules() {
  const { t } = useI18n();
  return computed<FormRules>(() => ({
    account: [requiredRule(t("pages.maint.server.rules.accountRequired"))],
    ip: [requiredRule(t("pages.maint.server.rules.ipRequired"))],
    name: [requiredRule(t("pages.maint.server.rules.nameRequired"))],
    password: [requiredRule(t("pages.maint.server.rules.passwordRequired"))],
    port: [requiredRule(t("pages.maint.server.rules.portRequired"))]
  }));
}
