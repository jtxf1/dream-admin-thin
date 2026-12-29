import editForm from "../form.vue";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps, FormQuery } from "./types.ts";
import { useCrudTable } from "@/hooks/useCrudTable";
import { useCrudFormDialog } from "@/hooks/useCrudFormDialog";
import { createIndexMethod } from "@/utils/tableColumns";

export function useApp() {
  const { t } = useI18n();
  /** 请求URL */
  const crudURL = "app";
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
    url: crudURL,
    batchConfirm: {
      content: count =>
        t("pages.maint.app.dialogs.deleteSelectedConfirm", { count }),
      title: t("common.systemTip"),
      confirmButtonText: t("common.ok"),
      cancelButtonText: t("common.cancel")
    },
    deleteSuccessText: ({ row }) =>
      row
        ? t("pages.maint.app.messages.deleted", { name: row.name })
        : t("pages.maint.app.messages.deletedSelected")
  });
  /** 表格索引 */
  const indexMethod = createIndexMethod(pagination);
  /**
   * 定义表头和数据格式
   */
  const columns = computed<TableColumnList>(() => [
    {
      type: "selection"
    },
    {
      type: "index",
      index: indexMethod
    },
    {
      label: t("pages.maint.app.fields.name"),
      prop: "name",
      minWidth: 70
    },
    {
      label: t("pages.maint.app.fields.port"),
      prop: "port",
      minWidth: 70
    },
    {
      label: t("pages.maint.app.fields.uploadPath"),
      prop: "uploadPath",
      minWidth: 70
    },
    {
      label: t("pages.maint.app.fields.deployPath"),
      prop: "deployPath",
      minWidth: 70
    },
    {
      label: t("pages.maint.app.fields.backupPath"),
      prop: "backupPath",
      minWidth: 70
    },
    {
      label: t("common.createDate"),
      prop: "createTime",
      minWidth: 70
    },
    {
      label: t("common.operation"),
      fixed: "right",
      width: 160,
      slot: "operation"
    }
  ]);
  const { openDialog } = useCrudFormDialog<FormItemProps, FormItemProps>(
    {
      url: crudURL,
      component: editForm,
      i18nPrefix: "pages.maint.app",
      width: "40%",
      copyWithoutSubmit: true,
      createFormInline: (mode, row) => {
        const isCopy = mode === "copy";
        return {
          id: isCopy ? null : row?.id,
          version: isCopy ? null : row?.version,
          name: isCopy ? null : row?.name,
          uploadPath: row?.uploadPath,
          deployPath: row?.deployPath,
          backupPath: row?.backupPath,
          port: row?.port,
          startScript: isCopy ? null : row?.startScript,
          deployScript: isCopy ? null : row?.deployScript
        };
      }
    },
    onSearch
  );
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
    /** 新增、编辑岗位 */
    openDialog,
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
    /** 导出 */
    exportClick
  };
}
