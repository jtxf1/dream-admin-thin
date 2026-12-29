import editForm from "../form.vue";
import { message } from "@/utils/message";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps, FormQuery } from "./types";
import { CRUD } from "@/api/utils";
import { useCrudTable } from "@/hooks/useCrudTable";
import { useCrudFormDialog } from "@/hooks/useCrudFormDialog";

export function useServer() {
  const { t } = useI18n();
  /** 请求URL */
  const crudURL = "serverDeploy";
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
        t("pages.maint.server.dialogs.deleteSelectedConfirm", { count }),
      title: t("common.systemTip"),
      confirmButtonText: t("common.ok"),
      cancelButtonText: t("common.cancel")
    },
    deleteSuccessText: ({ row }) =>
      row
        ? t("pages.maint.server.messages.deleted", { name: row.name })
        : t("pages.maint.server.messages.deletedSelected")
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
      label: t("pages.maint.server.fields.ip"),
      prop: "ip",
      minWidth: 70
    },
    {
      label: t("pages.maint.server.fields.port"),
      prop: "port",
      minWidth: 70
    },
    {
      label: t("pages.maint.server.fields.account"),
      prop: "account",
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
      i18nPrefix: "pages.maint.server",
      width: "25%",
      createFormInline: (_mode, row) => ({
        id: row?.id,
        version: row?.version,
        account: row?.account,
        ip: row?.ip,
        name: row?.name,
        password: row?.password,
        port: row?.port
      }),
      extraButtons: [
        {
          label: t("pages.maint.server.actions.testConnect"),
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
