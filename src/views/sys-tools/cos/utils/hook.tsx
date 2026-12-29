import editForm from "../form.vue";
import { message } from "@/utils/message";
import { addDialog } from "@/components/ReDialog";
import { computed, ref, h } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps, FormQuery } from "./types";
import { CRUD } from "@/api/utils";
import { createIndexMethod } from "@/utils/tableColumns";
import { useCrudTable } from "@/hooks/useCrudTable";
import { Logger } from "@/utils/http/modules/logger";

export function useCosBucket() {
  const { t } = useI18n();
  /** 请求URL */
  const crudURL = "cos/bucket";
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
    handleDelete,
    deleteAll,
    exportClick,
    handleSizeChange,
    handleCurrentChange,
    handleSelectionChange
  } = useCrudTable<FormQuery, FormItemProps>({
    url: crudURL,
    fetchFailedText: t("common.messages.loadFailed"),
    deleteSuccessText: ({ row, count }) =>
      count > 1
        ? t("pages.sysTools.cos.messages.batchDeleteSuccess")
        : t("pages.sysTools.cos.messages.deleteSuccess", {
            name: row?.bucketName || t("pages.sysTools.cos.messages.unknown")
          }),
    deleteFailedText: t("pages.sysTools.cos.messages.deleteFailed"),
    batchDeleteFailedText: t("pages.sysTools.cos.messages.batchDeleteFailed"),
    batchConfirm: {
      content: count =>
        t("pages.sysTools.cos.messages.batchDeleteConfirm", { count })
    },
    exportFailedText: t("pages.sysTools.cos.messages.exportFailed")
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
      label: t("pages.sysTools.cos.fields.bucketName"),
      prop: "bucketName",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.cos.fields.ownerName"),
      prop: "ownerName",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.cos.fields.ownerId"),
      prop: "ownerId",
      minWidth: 70
    },
    {
      label: t("common.createTime"),
      prop: "createTime",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.cos.fields.creationDate"),
      prop: "creationDate",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.cos.fields.location"),
      prop: "location",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.cos.fields.bucketType"),
      prop: "bucketType",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.cos.fields.type"),
      prop: "type",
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
  function openDialog(mode: "add" | "edit" = "add", row?: FormItemProps) {
    const formInline = {
      id: row?.id,
      version: row?.version,
      bucketName: row?.bucketName || "",
      ownerName: row?.ownerName || "",
      ownerId: row?.ownerId || "",
      createBy: row?.createBy || "",
      createTime: row?.createTime || null,
      updateBy: row?.updateBy || "",
      updateTime: row?.updateTime || null,
      deleted: row?.deleted || 0,
      creationDate: row?.creationDate || null,
      location: row?.location || "",
      bucketType: row?.bucketType || "",
      type: row?.type || ""
    };
    addDialog({
      title: t(
        mode === "add"
          ? "pages.sysTools.cos.dialogs.addTitle"
          : "pages.sysTools.cos.dialogs.editTitle"
      ),
      props: {
        formInline: formInline
      },
      width: "40%",
      draggable: true,
      fullscreenIcon: true,
      closeOnClickModal: false,
      popconfirm: {
        title: t(
          mode === "add"
            ? "pages.sysTools.cos.dialogs.confirmAdd"
            : "pages.sysTools.cos.dialogs.confirmEdit"
        )
      },
      contentRenderer: () =>
        h(editForm, { ref: formRef, formInline: formInline }),
      beforeSure: (done, { options }) => {
        if (!formRef.value) return;
        const FormRef = formRef.value.getRef();
        if (!FormRef) return;
        const curData = options.props.formInline as FormItemProps;
        if (!curData) return;
        function chores() {
          message(
            t(
              mode === "add"
                ? "pages.sysTools.cos.messages.addSuccess"
                : "pages.sysTools.cos.messages.editSuccess",
              {
                name:
                  curData.bucketName || t("pages.sysTools.cos.messages.unknown")
              }
            ),
            {
              type: "success"
            }
          );
          done(); // 关闭弹框
          onSearch(); // 刷新表格数据
        }
        FormRef.validate(valid => {
          if (valid) {
            // 表单规则校验通过
            if (mode === "add") {
              // 实际开发先调用新增接口，再进行下面操作
              CRUD.post<FormItemProps, FormItemProps>(crudURL, {
                data: curData
              })
                .then(() => chores())
                .catch(error => {
                  message(t("pages.sysTools.cos.messages.addFailed"), {
                    type: "error"
                  });
                  Logger.error("新增数据失败:", error);
                });
            } else if (mode === "edit") {
              CRUD.put<FormItemProps, FormItemProps>(crudURL, {
                data: curData
              })
                .then(() => chores())
                .catch(error => {
                  message(t("pages.sysTools.cos.messages.editFailed"), {
                    type: "error"
                  });
                  Logger.error("编辑数据失败:", error);
                });
            }
          }
        });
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
