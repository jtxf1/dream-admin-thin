import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps, FormQuery } from "./types";
import { useCrudTable } from "@/hooks/useCrudTable";

export function useHistory(formInline) {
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
    handleDelete,
    deleteAll,
    exportClick
  } = useCrudTable<FormQuery, FormItemProps>({
    url: "deployHistory",
    batchConfirm: {
      content: count =>
        t("pages.maint.history.dialogs.deleteSelectedConfirm", { count }),
      title: t("common.systemTip"),
      confirmButtonText: t("common.ok"),
      cancelButtonText: t("common.cancel")
    },
    deleteSuccessText: ({ row }) =>
      row
        ? t("pages.maint.history.messages.deleted", {
            name: (row as FormItemProps & { name?: string }).name
          })
        : t("pages.maint.history.messages.deletedSelected")
  });
  /**
   * 定义表头和数据格式
   */
  const columns = computed<TableColumnList>(() => [
    {
      type: "selection",
      hide: formInline?.id !== null && formInline?.id !== ""
    },
    {
      label: t("pages.maint.history.fields.appName"),
      prop: "appName",
      minWidth: 70
    },
    {
      label: t("pages.maint.history.fields.serverIp"),
      prop: "ip",
      minWidth: 70
    },
    {
      label: t("pages.maint.history.fields.deployUser"),
      prop: "deployUser",
      minWidth: 70
    },
    {
      label: t("pages.maint.history.fields.deployDate"),
      prop: "deployDate",
      minWidth: 70
    },
    {
      label: t("common.operation"),
      fixed: "right",
      width: 160,
      slot: "operation",
      hide: formInline?.id !== null && formInline?.id !== ""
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
    /** 删除岗位 */
    handleDelete,
    /** 分页大小 */
    handleSizeChange,
    /** 第几页 */
    handleCurrentChange,
    /** 多选 */
    handleSelectionChange,
    /** 删除 */
    deleteAll,
    exportClick
  };
}
