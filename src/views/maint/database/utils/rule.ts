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
        message: t("pages.maint.database.rules.nameRequired"),
        trigger: "blur"
      }
    ],
    jdbcUrl: [
      {
        required: true,
        message: t("pages.maint.database.rules.jdbcUrlRequired"),
        trigger: "blur"
      }
    ],
    userName: [
      {
        required: true,
        message: t("pages.maint.database.rules.userNameRequired"),
        trigger: "blur"
      }
    ],
    pwd: [
      {
        required: true,
        message: t("pages.maint.database.rules.pwdRequired"),
        trigger: "blur"
      }
    ]
  }));
}
