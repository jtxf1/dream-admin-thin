import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { FormRules } from "element-plus";
import { requiredRule } from "@/utils/formRules";

/** 自定义表单规则校验 */
export function useFormRules() {
  const { t } = useI18n();
  return computed<FormRules>(() => ({
    name: [requiredRule(t("pages.maint.app.rules.nameRequired"))],
    uploadPath: [requiredRule(t("pages.maint.app.rules.uploadPathRequired"))],
    deployPath: [requiredRule(t("pages.maint.app.rules.deployPathRequired"))],
    backupPath: [requiredRule(t("pages.maint.app.rules.backupPathRequired"))],
    port: [requiredRule(t("pages.maint.app.rules.portRequired"))],
    startScript: [requiredRule(t("pages.maint.app.rules.startScriptRequired"))],
    deployScript: [
      requiredRule(t("pages.maint.app.rules.deployScriptRequired"))
    ]
  }));
}
