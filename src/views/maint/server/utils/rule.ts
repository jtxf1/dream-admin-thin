import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { FormRules } from "element-plus";

/** 自定义表单规则校验 */
export function useFormRules() {
  const { t } = useI18n();
  return computed<FormRules>(() => ({
    account: [
      {
        required: true,
        message: t("pages.maint.server.rules.accountRequired"),
        trigger: "blur"
      }
    ],
    ip: [
      {
        required: true,
        message: t("pages.maint.server.rules.ipRequired"),
        trigger: "blur"
      }
    ],
    name: [
      {
        required: true,
        message: t("pages.maint.server.rules.nameRequired"),
        trigger: "blur"
      }
    ],
    password: [
      {
        required: true,
        message: t("pages.maint.server.rules.passwordRequired"),
        trigger: "blur"
      }
    ],
    port: [
      {
        required: true,
        message: t("pages.maint.server.rules.portRequired"),
        trigger: "blur"
      }
    ]
  }));
}
