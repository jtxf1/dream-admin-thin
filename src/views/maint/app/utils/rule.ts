import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { FormRules } from "element-plus";

/** 自定义表单规则校验 */
export function useFormRules() {
  const { t } = useI18n();
  return computed<FormRules>(() => ({
    name: [
      {
        required: true,
        message: t("pages.maint.app.rules.nameRequired"),
        trigger: "blur"
      }
    ],
    uploadPath: [
      {
        required: true,
        message: t("pages.maint.app.rules.uploadPathRequired"),
        trigger: "blur"
      }
    ],
    deployPath: [
      {
        required: true,
        message: t("pages.maint.app.rules.deployPathRequired"),
        trigger: "blur"
      }
    ],
    backupPath: [
      {
        required: true,
        message: t("pages.maint.app.rules.backupPathRequired"),
        trigger: "blur"
      }
    ],
    port: [
      {
        required: true,
        message: t("pages.maint.app.rules.portRequired"),
        trigger: "blur"
      }
    ],
    startScript: [
      {
        required: true,
        message: t("pages.maint.app.rules.startScriptRequired"),
        trigger: "blur"
      }
    ],
    deployScript: [
      {
        required: true,
        message: t("pages.maint.app.rules.deployScriptRequired"),
        trigger: "blur"
      }
    ]
  }));
}
