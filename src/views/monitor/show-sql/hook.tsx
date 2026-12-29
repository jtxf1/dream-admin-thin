import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { formatTime } from "@/utils/date";
import { getShowSql, type IShowSql } from "@/api/monitor/log";
import type { PageQuery } from "@/utils/http/ApiAbstract";
import { addDialog } from "@/components/ReDialog";
import { Code } from "@/components/ReCodeEditor";
import { View as IconView } from "@element-plus/icons-vue";
import { useCrudTable } from "@/hooks/useCrudTable";

type ShowSqlRow = IShowSql & {
  id?: number | string;
  description?: string;
};

export function useSql() {
  const { t } = useI18n();
  const {
    formQuery,
    loading,
    dataList,
    pagination,
    onSearch,
    resetForm,
    handleSizeChange,
    handleCurrentChange
  } = useCrudTable<PageQuery, ShowSqlRow>({
    url: "generator/slowLog",
    createQuery: () => ({ sort: "id,asc" }),
    fetcher: params => getShowSql(params.params)
  });
  /**
   * 定义表头和数据格式
   */
  const columns = computed<TableColumnList>(() => [
    {
      label: t("pages.monitor.showSql.fields.startTime"),
      prop: "startTime",
      minWidth: 100
    },
    {
      label: t("pages.monitor.showSql.fields.host"),
      prop: "userHost",
      minWidth: 70
    },
    {
      label: t("pages.monitor.showSql.fields.queryTime"),
      prop: "queryTime",
      minWidth: 40,
      formatter: ({ queryTime }) => formatTime(queryTime, "mm:ss")
    },
    {
      label: t("pages.monitor.showSql.fields.lockTime"),
      prop: "lockTime",
      minWidth: 40,
      formatter: ({ lockTime }) => formatTime(lockTime, "mm:ss")
    },
    {
      label: t("pages.monitor.showSql.fields.rowsSent"),
      prop: "rowsSent",
      minWidth: 70
    },
    {
      label: t("pages.monitor.showSql.fields.rowsExamined"),
      prop: "rowsExamined",
      minWidth: 70
    },
    {
      label: t("pages.monitor.showSql.fields.database"),
      prop: "db",
      minWidth: 70
    },
    {
      label: t("pages.monitor.showSql.fields.lastInsertId"),
      prop: "lastInsertId",
      minWidth: 70
    },
    {
      label: t("pages.monitor.showSql.fields.insertId"),
      prop: "insertId",
      minWidth: 70
    },
    {
      label: t("pages.monitor.showSql.fields.serverId"),
      prop: "serverId",
      minWidth: 70
    },
    {
      label: "sql",
      prop: "sqlText",
      minWidth: 180,
      cellRenderer: ({ row, props }) => (
        <el-link
          class="table-cell-text"
          type="warning"
          size={props.size}
          effect="dark"
          icon={IconView}
          onClick={() => onHideFooterClick(row)}
        >
          {row.sqlText}
        </el-link>
      )
    },
    {
      label: t("pages.monitor.showSql.fields.threadId"),
      prop: "threadId",
      minWidth: 70
    }
  ]);

  function onHideFooterClick(row: ShowSqlRow) {
    addDialog({
      title: row.description,
      hideFooter: true,
      fullscreen: true,
      contentRenderer: () => (
        <p>
          <Code code={row?.sqlText} type="type" />
        </p>
      )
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
    handleCurrentChange
  };
}
