import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { LogsProps, FormQuery } from "./types";
import { ReStatusTag } from "@/components/ReStatusTag";
import { createIndexMethod } from "@/utils/tableColumns";
import { useExceptionDetailDialog } from "@/hooks/useExceptionDetailDialog";
import { useCrudTable } from "@/hooks/useCrudTable";

export function useJobLogs() {
  const { t } = useI18n();
  const { open: openExceptionDetail } = useExceptionDetailDialog<LogsProps>({
    fetchDetail: async row => ({
      data: { exception: row.exceptionDetail }
    }),
    title: row => row.jobName
  });
  /** 请求URL */
  const crudURL = "jobs/logs";
  const {
    formQuery,
    dataList,
    loading,
    pagination,
    onSearch,
    handleSizeChange,
    handleCurrentChange,
    exportClick
  } = useCrudTable<FormQuery, LogsProps>({
    url: crudURL,
    createQuery: () => ({ sort: "id,asc" }) as FormQuery,
    fetchFailedText: t("pages.system.jobs.messages.fetchFailed", {
      error: t("common.messages.unknownError")
    })
  });
  /** 表格索引 */
  const indexMethod = createIndexMethod(pagination);
  /**
   * 定义表头和数据格式
   */
  const columns = computed<TableColumnList>(() => [
    {
      type: "index",
      index: indexMethod
    },
    {
      label: t("pages.system.jobs.fields.jobName"),
      prop: "jobName",
      minWidth: 70
    },
    {
      label: t("pages.system.jobs.fields.beanName"),
      prop: "beanName",
      minWidth: 70
    },
    {
      label: t("pages.system.jobs.fields.methodName"),
      prop: "methodName",
      minWidth: 70
    },
    {
      label: t("pages.system.jobs.fields.params"),
      prop: "params",
      minWidth: 70
    },
    {
      label: "cron",
      prop: "cronExpression",
      minWidth: 70
    },
    {
      label: t("pages.system.jobs.fields.exceptionDetail"),
      prop: "exceptionDetail",
      minWidth: 70,
      cellRenderer: ({ row, props }) => (
        <ReStatusTag
          v-show={!row.isSuccess}
          size={props.size}
          type="danger"
          effect="dark"
          fallbackLabel={t("pages.system.jobs.logs.viewException")}
          onClick={() => openExceptionDetail(row)}
        />
      )
    },
    {
      label: t("pages.system.jobs.fields.time"),
      prop: "time",
      minWidth: 70,
      cellRenderer: ({ row, props }) => (
        <ReStatusTag size={props.size} preset="duration" time={row.time} />
      )
    },
    {
      label: t("common.status"),
      prop: "isSuccess",
      minWidth: 70,
      cellRenderer: ({ row, props }) => (
        <ReStatusTag
          size={props.size}
          value={row.isSuccess}
          options={[
            {
              value: true,
              label: t("common.success"),
              type: "success"
            },
            {
              value: false,
              label: t("common.failed"),
              type: "danger"
            }
          ]}
        />
      )
    },
    {
      label: t("common.createDate"),
      prop: "createTime",
      minWidth: 110
    }
  ]);

  return {
    formQuery,
    loading,
    columns,
    dataList,
    pagination,
    /** 搜索 */
    onSearch,
    /** 分页大小 */
    handleSizeChange,
    /** 第几页 */
    handleCurrentChange,
    /** 导出 */
    exportClick
  };
}
