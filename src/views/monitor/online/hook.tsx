import { computed } from "vue";
import { useI18n } from "vue-i18n";
import {
  get,
  del,
  type IOnline,
  type IOnlineQueryCriteria
} from "@/api/monitor/online";
import { message } from "@/utils/message";
import { formatDateTime } from "@/utils/date";
import { useCrudTable } from "@/hooks/useCrudTable";

type OnlineRow = IOnline & { id?: number | string };

export function useOnline() {
  const { t } = useI18n();
  const {
    formQuery,
    dataList,
    loading,
    pagination,
    multipleSelection,
    onSearch,
    resetForm,
    handleSizeChange,
    handleCurrentChange,
    handleSelectionChange,
    exportClick
  } = useCrudTable<IOnlineQueryCriteria, OnlineRow>({
    url: "auth/online",
    createQuery: () => ({
      page: 0,
      size: 10,
      username: ""
    }),
    fetcher: params => get({ username: params.params.username })
  });

  async function handleOffline(row: OnlineRow) {
    try {
      await del([row?.id as string]);
      message(
        t("pages.monitor.online.messages.offlineSuccess", {
          name: row.nickName
        }),
        { type: "success" }
      );
      await onSearch();
    } catch {
      message(
        t("pages.monitor.online.messages.offlineFailed", {
          name: row.nickName
        }),
        { type: "error" }
      );
    }
  }

  async function handleOfflineAll() {
    try {
      await del(multipleSelection.value.map(item => item.id as string));
      message(t("pages.monitor.online.messages.offlineAllSuccess"), {
        type: "success"
      });
      await onSearch();
    } catch {
      message(t("pages.monitor.online.messages.offlineAllFailed"), {
        type: "error"
      });
    }
  }

  const columns = computed<TableColumnList>(() => [
    {
      type: "selection",
      align: "left"
    },
    {
      label: t("pages.monitor.online.fields.username"),
      prop: "userName",
      minWidth: 100
    },
    {
      label: t("pages.monitor.online.fields.nickName"),
      prop: "nickName",
      minWidth: 100
    },
    {
      label: t("pages.monitor.online.fields.dept"),
      prop: "dept",
      minWidth: 140
    },
    {
      label: t("pages.monitor.online.fields.loginIp"),
      prop: "ip",
      minWidth: 140
    },
    {
      label: t("pages.monitor.online.fields.loginAddress"),
      prop: "address",
      minWidth: 140
    },
    {
      label: t("pages.monitor.online.fields.browser"),
      prop: "browser",
      minWidth: 100
    },
    {
      label: t("pages.monitor.online.fields.loginTime"),
      prop: "loginTime",
      minWidth: 180,
      formatter: ({ loginTime }) => formatDateTime(loginTime)
    },
    {
      label: t("common.operation"),
      fixed: "right",
      slot: "operation"
    }
  ]);

  return {
    formQuery,
    loading,
    columns,
    dataList,
    multipleSelection,
    pagination,
    /** 搜索 */
    onSearch,
    /** 重置 */
    resetForm,
    /** 强制下线 */
    handleDelete: handleOffline,
    /** 分页大小 */
    handleSizeChange,
    /** 第几页 */
    handleCurrentChange,
    /** 多选 */
    handleSelectionChange,
    /** 批量强制下线 */
    deleteAll: handleOfflineAll,
    /** 导出 */
    exportClick
  };
}
