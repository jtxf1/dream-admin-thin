import { message } from "@/utils/message";
import {
  get,
  download,
  delInfo,
  queryErrorLogDetail,
  type ILog,
  type LogQueryCriteria
} from "@/api/monitor/log";
import { computed, toRaw } from "vue";
import { useI18n } from "vue-i18n";
import { ReStatusTag } from "@/components/ReStatusTag";
import { formatDateTime } from "@/utils/date";
import { useExceptionDetailDialog } from "@/hooks/useExceptionDetailDialog";
import { useCrudTable } from "@/hooks/useCrudTable";
import { useBlobExport } from "@/hooks/useBlobExport";

export function useLog() {
  const { t } = useI18n();
  const { open: openExceptionDetail } = useExceptionDetailDialog<ILog>({
    fetchDetail: row => queryErrorLogDetail(row.id as number),
    title: row => row.description
  });
  const {
    formQuery,
    dataList,
    loading,
    pagination,
    onSearch,
    resetForm,
    handleSizeChange,
    handleCurrentChange
  } = useCrudTable<LogQueryCriteria, ILog>({
    url: "logs",
    createQuery: () => ({
      blurry: "",
      createTime: [],
      logType: "",
      page: 0,
      size: 10
    }),
    fetcher: params => get(toRaw(params.params))
  });
  const { exportClick } = useBlobExport(() => download(null));

  const columns = computed<TableColumnList>(() => [
    {
      type: "expand",
      slot: "expand"
    },
    {
      label: t("pages.monitor.log.fields.username"),
      prop: "username",
      minWidth: 100
    },
    {
      label: t("pages.monitor.log.fields.loginIp"),
      prop: "requestIp",
      minWidth: 140
    },
    {
      label: t("pages.monitor.log.fields.loginAddress"),
      prop: "address",
      minWidth: 140
    },
    {
      label: t("common.description"),
      prop: "description",
      minWidth: 100
    },
    {
      label: t("pages.monitor.log.fields.browser"),
      prop: "browser",
      minWidth: 100
    },
    {
      label: t("pages.monitor.log.fields.requestTime"),
      prop: "time",
      minWidth: 100,
      cellRenderer: ({ row, props }) => (
        <ReStatusTag size={props.size} preset="duration" time={row.time} />
      )
    },
    {
      label: t("pages.monitor.log.fields.requestType"),
      prop: "logType",
      minWidth: 100,
      cellRenderer: ({ row, props }) => (
        <ReStatusTag
          size={props.size}
          value={row.logType}
          fallbackLabel={row.logType}
          options={[
            {
              value: "INFO",
              label: row.logType,
              type: "success"
            },
            {
              value: "ERROR",
              label: row.logType,
              type: "danger"
            }
          ]}
        />
      )
    },
    {
      label: t("common.createTime"),
      prop: "createTime",
      minWidth: 180,
      formatter: ({ createTime }) => formatDateTime(createTime)
    },
    {
      label: t("pages.monitor.log.fields.exceptionDetail"),
      prop: "exceptionDetail",
      minWidth: 180,
      cellRenderer: ({ row, props }) => (
        <ReStatusTag
          v-show={row.logType === "ERROR"}
          size={props.size}
          type="danger"
          effect="dark"
          fallbackLabel={t("pages.monitor.log.actions.viewException")}
          onClick={() => openExceptionDetail(row)}
        />
      )
    }
  ]);

  /** 清空日志 */
  function clearAll() {
    delInfo()
      .then(() => {
        // 根据实际业务，调用接口删除所有日志数据
        message(t("pages.monitor.log.messages.clearSuccess"), {
          type: "success"
        });
        onSearch();
      })
      .catch(err => {
        // 根据实际业务，调用接口删除所有日志数据
        message(err.message, {
          type: "error"
        });
      });
  }

  return {
    formQuery,
    loading,
    columns,
    dataList,
    pagination,
    /** 搜索 */
    onSearch,
    /** 重置 */
    resetForm,
    /** 分页大小 */
    handleSizeChange,
    /** 第几页 */
    handleCurrentChange,
    /** 清空日志 */
    clearAll,
    /** 导出 */
    exportClick
  };
}
