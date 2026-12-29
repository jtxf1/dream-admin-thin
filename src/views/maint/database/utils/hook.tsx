import editForm from "../form.vue";
import upload from "../upload.vue";
import { message } from "@/utils/message";
import { addDialog } from "@/components/ReDialog";
import { computed, ref, h } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps, FormQuery } from "./types";
import { CRUD } from "@/api/utils";
import { useCrudTable } from "@/hooks/useCrudTable";
import { useCrudFormDialog } from "@/hooks/useCrudFormDialog";

export function useDatabase() {
  const { t } = useI18n();
  /** 请求URL */
  const crudURL = "database";
  /** 新增编辑内容渲染 */
  const formRef = ref();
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
        t("pages.maint.database.dialogs.deleteSelectedConfirm", { count }),
      title: t("common.systemTip"),
      confirmButtonText: t("common.ok"),
      cancelButtonText: t("common.cancel")
    },
    deleteSuccessText: ({ row }) =>
      row
        ? t("pages.maint.database.messages.deleted", { name: row.name })
        : t("pages.maint.database.messages.deletedSelected")
  });
  /**
   * 定义表头和数据格式
   */
  const columns = computed<TableColumnList>(() => [
    {
      type: "selection"
    },
    {
      label: t("common.name"),
      prop: "name",
      minWidth: 70
    },
    {
      label: t("pages.maint.database.fields.jdbcUrl"),
      prop: "jdbcUrl",
      minWidth: 70
    },
    {
      label: t("pages.maint.database.fields.userName"),
      prop: "userName",
      minWidth: 70
    },
    {
      label: t("common.createTime"),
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
      i18nPrefix: "pages.maint.database",
      width: "40%",
      createFormInline: (_mode, row) => ({
        id: row?.id,
        version: row?.version,
        name: row?.name,
        jdbcUrl: row?.jdbcUrl,
        userName: row?.userName,
        pwd: row?.pwd
      }),
      transformPayload: (mode, data) =>
        mode === "add" ? { ...data, id: null } : data,
      extraButtons: [
        {
          label: t("pages.maint.database.actions.testConnect"),
          type: "warning",
          text: true,
          bg: true,
          onClick: async ({ formInline: curData, formRef: formInstance }) => {
            const valid = await formInstance?.validate().catch(() => false);
            if (!valid) return;
            try {
              const test = await CRUD.post<FormItemProps, FormItemProps>(
                crudURL + "/testConnect",
                {
                  data: curData
                }
              );
              if (test.data) {
                message(t("common.success"), {
                  type: "success"
                });
              } else {
                message(t("common.failed"), {
                  type: "error"
                });
              }
            } catch {
              message(t("common.failed"), {
                type: "error"
              });
            }
          }
        }
      ]
    },
    onSearch
  );
  function formUpload(
    title = t("pages.maint.database.actions.runScript"),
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
      contentRenderer: () => h(upload, { ref: formRef, formInline: formInline })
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
