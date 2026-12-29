import editForm from "../form.vue";
import upload from "../upload.vue";
import { addDialog } from "@/components/ReDialog";
import { computed, h } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps, FormQuery } from "./types";
import { useCrudTable } from "@/hooks/useCrudTable";
import { useCrudFormDialog } from "@/hooks/useCrudFormDialog";

export function useStorage() {
  const { t } = useI18n();
  /** 请求URL */
  const crudURL = "localStorage";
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
    fetchFailedText: t("common.messages.loadFailed"),
    batchConfirm: {
      content: count =>
        t("pages.sysTools.storage.messages.batchDeleteConfirm", { count }),
      title: t("common.systemTip"),
      confirmButtonText: t("common.ok"),
      cancelButtonText: t("common.cancel")
    },
    deleteSuccessText: ({ row }) =>
      row
        ? t("pages.sysTools.storage.messages.deleteSuccess", {
            name: row.name || t("pages.sysTools.storage.messages.unknown")
          })
        : t("pages.sysTools.storage.messages.batchDeleteSuccess")
  });

  /**
   * 定义表头和数据格式
   */
  const columns = computed<TableColumnList>(() => [
    {
      type: "selection"
    },
    {
      label: t("pages.sysTools.storage.fields.name"),
      prop: "name",
      minWidth: 120,
      cellRenderer: scope => (
        // 文本超出列宽时截断显示省略号，完整名称由表格的
        // showOverflowTooltip 在悬停时展示，链接地址保持不变
        <el-link
          class="table-cell-text"
          href={scope.row.path}
          type="primary"
          target="_blank"
        >
          {scope.row.name}
        </el-link>
      )
    },
    {
      label: t("pages.sysTools.storage.fields.image"),
      minWidth: 100,
      slot: "image"
    },
    {
      label: t("pages.sysTools.storage.fields.suffix"),
      prop: "suffix",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.storage.fields.type"),
      prop: "type",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.storage.fields.size"),
      prop: "size",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.storage.fields.createBy"),
      prop: "createBy",
      minWidth: 70
    },
    {
      label: t("common.createDate"),
      prop: "createTime",
      minWidth: 70
    }
  ]);
  const { openDialog } = useCrudFormDialog<FormItemProps, FormItemProps>(
    {
      url: crudURL,
      component: editForm,
      i18nPrefix: "pages.sysTools.storage",
      width: "40%",
      createFormInline: (_mode, row) => ({
        id: row?.id,
        version: row?.version,
        realName: row?.realName || "",
        name: row?.name || "",
        suffix: row?.suffix || "",
        path: row?.path || "",
        type: row?.type || "",
        size: row?.size || ""
      }),
      confirmTitle: mode =>
        t(
          mode === "add"
            ? "pages.sysTools.storage.dialogs.confirmAdd"
            : "pages.sysTools.storage.dialogs.confirmEdit"
        ),
      failedText: mode =>
        t(
          mode === "add"
            ? "pages.sysTools.storage.messages.addFailed"
            : "pages.sysTools.storage.messages.editFailed"
        ),
      successText: (mode, data) =>
        t(
          mode === "add"
            ? "pages.sysTools.storage.messages.addSuccess"
            : "pages.sysTools.storage.messages.editSuccess",
          {
            name: data.name || t("pages.sysTools.storage.messages.unknown")
          }
        )
    },
    onSearch
  );
  function formUpload(
    title = t("pages.sysTools.storage.dialogs.uploadTitle"),
    row?: FormItemProps
  ) {
    const formInline = {
      id: row?.id
    };
    addDialog({
      title: `${title}`,
      props: {
        formInline: formInline
      },
      draggable: true,
      fullscreenIcon: true,
      closeOnClickModal: false,
      hideFooter: true,
      contentRenderer: () => h(upload, { ref: null, formInline: formInline })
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
    exportClick,
    formUpload
  };
}
