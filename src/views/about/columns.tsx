import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { ReStatusTag } from "@/components/ReStatusTag";

export function useColumns() {
  const { pkg, lastBuildTime } = __APP_INFO__;
  const { version, engines } = pkg;
  const { t } = useI18n();
  const columns = computed(() => [
    {
      label: t("pages.about.currentVersion"),
      cellRenderer: () => {
        return (
          <ReStatusTag size="large" class="!text-base">
            {version}
          </ReStatusTag>
        );
      }
    },
    {
      label: t("pages.about.buildTime"),
      cellRenderer: () => {
        return (
          <ReStatusTag size="large" class="!text-base">
            {lastBuildTime}
          </ReStatusTag>
        );
      }
    },
    {
      label: t("pages.about.nodeVersion"),
      cellRenderer: () => {
        return (
          <ReStatusTag size="large" class="!text-base">
            {engines.node}
          </ReStatusTag>
        );
      }
    },
    {
      label: t("pages.about.pnpmVersion"),
      cellRenderer: () => {
        return (
          <ReStatusTag size="large" class="!text-base">
            {engines.pnpm}
          </ReStatusTag>
        );
      }
    },
    {
      label: t("pages.about.fullRepo"),
      className: "pure-version",
      cellRenderer: () => {
        return (
          <a
            href="https://github.com/pure-admin/vue-pure-admin"
            target="_blank"
          >
            <span style="color: var(--el-color-primary)">
              {t("pages.about.fullRepoLink")}
            </span>
          </a>
        );
      }
    },
    {
      label: t("pages.about.thinRepo"),
      className: "pure-version",
      cellRenderer: () => {
        return (
          <a
            href="https://github.com/pure-admin/pure-admin-thin"
            target="_blank"
          >
            <span style="color: var(--el-color-primary)">
              {t("pages.about.thinRepoLink")}
            </span>
          </a>
        );
      }
    },
    {
      label: t("pages.about.docs"),
      className: "pure-version",
      cellRenderer: () => {
        return (
          <a
            href="https://yiming_chang.gitee.io/pure-admin-doc"
            target="_blank"
          >
            <span style="color: var(--el-color-primary)">
              {t("pages.about.docsLink")}
            </span>
          </a>
        );
      }
    },
    {
      label: t("pages.about.preview"),
      className: "pure-version",
      cellRenderer: () => {
        return (
          <a
            href="https://yiming_chang.gitee.io/vue-pure-admin"
            target="_blank"
          >
            <span style="color: var(--el-color-primary)">
              {t("pages.about.previewLink")}
            </span>
          </a>
        );
      }
    }
  ]);

  return {
    columns
  };
}
