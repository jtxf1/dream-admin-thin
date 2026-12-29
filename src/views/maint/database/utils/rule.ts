import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { FormRules } from "element-plus";
import { requiredRule } from "@/utils/formRules";

/** 自定义表单规则校验 */
export function useFormRules() {
  const { t } = useI18n();
  return computed<FormRules>(() => ({
    name: [requiredRule(t("pages.maint.database.rules.nameRequired"))],
    jdbcUrl: [requiredRule(t("pages.maint.database.rules.jdbcUrlRequired"))],
    userName: [requiredRule(t("pages.maint.database.rules.userNameRequired"))],
    pwd: [requiredRule(t("pages.maint.database.rules.pwdRequired"))]
  }));
}
