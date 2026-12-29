import editForm from "../form.vue";
import { message } from "@/utils/message";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps, FormQuery } from "./types.ts";
import { CRUD } from "@/api/utils";
import { useCrudTable } from "@/hooks/useCrudTable";
import { useCrudDialog } from "@/hooks/useCrudDialog";

export function useApp() {
  const { t } = useI18n();
  /** 请求URL */
  const crudURL = "app";
  /** 新增编辑弹窗 */
  const { openDialog: openCrudDialog } = useCrudDialog<FormItemProps>();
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
  const indexMethod = (index: number) => {
    return index + 1 + (pagination.currentPage - 1) * pagination.pageSize;
  };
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
  /**
   * 新增修改函数
   * @param mode 模式
   * @param row 数据
   */
  function openDialog(
    mode: "add" | "edit" | "copy" = "add",
    row?: FormItemProps
  ) {
    const isCopy = mode === "copy";
    const formInline = {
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
    const title =
      mode === "add"
        ? t("pages.maint.app.dialogs.addTitle")
        : mode === "edit"
          ? t("pages.maint.app.dialogs.editTitle")
          : t("pages.maint.app.dialogs.copyTitle");
    const confirmTitle =
      mode === "add"
        ? t("pages.maint.app.dialogs.addConfirm")
        : mode === "edit"
          ? t("pages.maint.app.dialogs.editConfirm")
          : t("pages.maint.app.dialogs.copyConfirm");
    openCrudDialog({
      title,
      formInline,
      component: editForm,
      width: "40%",
      confirmTitle,
      failedText: t(
        mode === "add"
          ? "common.messages.addFailed"
          : "common.messages.editFailed"
      ),
      onSubmit: async (curData, formInstance) => {
        const valid = await formInstance?.validate().catch(() => false);
        if (!valid) return false;
        if (mode === "copy") return false;
        if (mode === "add") {
          await CRUD.post<FormItemProps, FormItemProps>(crudURL, {
            data: curData
          });
        } else if (mode === "edit") {
          await CRUD.put<FormItemProps, FormItemProps>(crudURL, {
            data: curData
          });
        }
        message(
          t(
            mode === "add"
              ? "pages.maint.app.messages.addSuccess"
              : "pages.maint.app.messages.editSuccess",
            { name: curData.name }
          ),
          {
            type: "success"
          }
        );
        onSearch();
      }
    });
  }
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
