import { message } from "@/utils/message";
import { ref, computed } from "vue";
import { useI18n } from "vue-i18n";
import type {
  FormItemProps,
  FormQuery,
  DictDetailProps,
  FormDetailQuery
} from "./types";
import { CRUD } from "@/api/utils";
import { useCrudTable } from "@/hooks/useCrudTable";
import { createIndexMethod } from "@/utils/tableColumns";

export function useDept() {
  const { t } = useI18n();
  /** 请求URL */
  const crudURL = "dict";
  const crudDictDetailURL = "dictDetail";
  /** 新增编辑内容渲染 */
  const formRef = ref();
  /** 字典列表 */
  const dictsDetails = ref([]);

  const {
    formQuery,
    dataList,
    loading,
    multipleSelection,
    pagination,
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
    createQuery: () => ({ sort: "id,asc" }),
    deleteConfirm: false,
    batchConfirm: {
      content: count =>
        t("pages.system.dict.dialogs.deleteSelectedConfirm", { count }),
      title: t("common.systemTip"),
      confirmButtonText: t("common.ok"),
      cancelButtonText: t("common.cancel")
    },
    fetchFailedText: t("pages.system.dict.messages.fetchFailed", {
      error: t("common.messages.unknownError")
    }),
    deleteFailedText: t("pages.system.dict.messages.deleteFailed", {
      error: t("common.messages.unknownError")
    }),
    exportFailedText: t("pages.system.dict.messages.exportFailed", {
      error: t("common.messages.unknownError")
    }),
    deleteSuccessText: ({ row }) =>
      row
        ? t("pages.system.dict.messages.deleteSuccess", { name: row.name })
        : t("pages.system.dict.messages.deleteSelectedSuccess")
  });
  pagination.align = "left";

  const {
    formQuery: formQuery1,
    dataList: dataListDictDetail,
    loading: loadingDictDetail,
    pagination: paginationDictDetail,
    onSearch: onSearchDictDetail,
    handleSizeChange: handleSizeChange1,
    handleCurrentChange: handleCurrentChange1,
    handleDelete: handleDelete1
  } = useCrudTable<FormDetailQuery, DictDetailProps>({
    url: crudDictDetailURL,
    createQuery: () => ({ sort: "id,asc" }),
    immediate: false,
    deleter: ids => CRUD.delete(crudDictDetailURL + "/" + ids[0]),
    deleteConfirm: false,
    fetchFailedText: t("pages.system.dict.messages.fetchDetailFailed", {
      error: t("common.messages.unknownError")
    }),
    deleteFailedText: t("pages.system.dict.messages.deleteDetailFailed", {
      error: t("common.messages.unknownError")
    }),
    deleteSuccessText: ({ row }) =>
      t("pages.system.dict.messages.deleteDetailSuccess", {
        name: row?.label
      })
  });
  paginationDictDetail.align = "left";
  loadingDictDetail.value = false;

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
      label: t("pages.system.dict.fields.name"),
      prop: "name",
      minWidth: 70
    },
    {
      label: t("common.description"),
      prop: "description",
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
  const columnsDictDetail = computed<TableColumnList>(() => [
    {
      label: t("pages.system.dict.fields.dict"),
      prop: "dict.description",
      minWidth: 70
    },
    {
      label: t("pages.system.dict.fields.label"),
      prop: "label",
      minWidth: 70
    },
    {
      label: t("pages.system.dict.fields.value"),
      prop: "value",
      minWidth: 70
    },
    {
      label: t("common.sort"),
      prop: "dictSort",
      minWidth: 70
    },
    {
      label: t("common.description"),
      prop: "description",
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
   * @param mode 模式：add 新增 / edit 编辑
   * @param row 数据
   */
  const dialogVisible = ref(false);
  const dialogLoading = ref(false);
  const dialogTitle = ref("");
  const dialogFormInline = ref<FormItemProps>({});
  let dialogMode: "add" | "edit" = "add";

  function openDialog(mode: "add" | "edit" = "add", row?: FormItemProps) {
    dialogMode = mode;
    dialogTitle.value =
      mode === "edit"
        ? t("pages.system.dict.dialogs.editTitle")
        : t("pages.system.dict.dialogs.addTitle");
    dialogFormInline.value = {
      id: row?.id,
      name: row?.name,
      description: row?.description
    };
    dialogVisible.value = true;
  }

  async function handleSave() {
    const FormRef = formRef.value?.getRef();
    const curData = dialogFormInline.value;
    const isEdit = dialogMode === "edit";
    try {
      const valid = await FormRef?.validate().catch(() => false);
      if (!valid) return;
      dialogLoading.value = true;
      if (!isEdit) {
        await CRUD.post<FormItemProps, FormItemProps>(crudURL, {
          data: curData
        });
      } else {
        await CRUD.put<FormItemProps, FormItemProps>(crudURL, {
          data: curData
        });
      }
      message(
        isEdit
          ? t("pages.system.dict.messages.editSuccess", {
              name: curData.name
            })
          : t("pages.system.dict.messages.addSuccess", {
              name: curData.name
            }),
        {
          type: "success"
        }
      );
      dialogVisible.value = false;
      onSearch();
    } catch (error) {
      message(
        t("common.messages.operationFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
    } finally {
      dialogLoading.value = false;
    }
  }

  /**
   * 新增修改函数
   * @param mode 模式：add 新增 / edit 编辑
   * @param row 数据
   */
  const detailFormRef = ref();
  const detailDialogVisible = ref(false);
  const detailDialogLoading = ref(false);
  const detailDialogTitle = ref("");
  const detailDialogFormInline = ref<DictDetailProps>({});
  let detailDialogMode: "add" | "edit" = "add";

  function openDialog1(mode: "add" | "edit" = "add", row?: DictDetailProps) {
    detailDialogMode = mode;
    detailDialogTitle.value =
      mode === "edit"
        ? t("pages.system.dict.dialogs.editDetailTitle")
        : t("pages.system.dict.dialogs.addDetailTitle");
    detailDialogFormInline.value = {
      id: row?.id,
      blurry: row?.blurry,
      dict: row?.dict,
      label: row?.label,
      value: row?.value,
      dictSort: row?.dictSort ?? 0,
      description: row?.description,
      version: row?.version
    };
    detailDialogVisible.value = true;
  }

  async function handleSaveDetail() {
    const FormRef = detailFormRef.value?.getRef();
    const curData = detailDialogFormInline.value;
    const isEdit = detailDialogMode === "edit";
    try {
      const valid = await FormRef?.validate().catch(() => false);
      if (!valid) return;
      detailDialogLoading.value = true;
      curData.dict = { id: formQuery1.id };
      if (!isEdit) {
        await CRUD.post<DictDetailProps, FormItemProps>(crudDictDetailURL, {
          data: curData
        });
      } else {
        await CRUD.put<DictDetailProps, FormItemProps>(crudDictDetailURL, {
          data: curData
        });
      }
      message(
        isEdit
          ? t("pages.system.dict.messages.editDetailSuccess", {
              name: curData.description
            })
          : t("pages.system.dict.messages.addDetailSuccess", {
              name: curData.description
            }),
        {
          type: "success"
        }
      );
      detailDialogVisible.value = false;
      onSearchDictDetail();
    } catch (error) {
      message(
        t("common.messages.operationFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
    } finally {
      detailDialogLoading.value = false;
    }
  }

  async function handleRowClick(row: any) {
    formQuery1.sort = "dictSort,asc;dict_id,asc";
    formQuery1.id = row.id;
    await onSearchDictDetail();
  }

  return {
    formQuery,
    loading,
    columns,
    dataList,
    multipleSelection,
    pagination,
    dictsDetails,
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
    handleRowClick,
    dataListDictDetail,
    loadingDictDetail,
    paginationDictDetail,
    columnsDictDetail,
    onSearchDictDetail,
    handleSizeChange1,
    handleCurrentChange1,
    openDialog1,
    handleDelete1,
    formRef,
    dialogVisible,
    dialogLoading,
    dialogTitle,
    dialogFormInline,
    handleSave,
    detailFormRef,
    detailDialogVisible,
    detailDialogLoading,
    detailDialogTitle,
    detailDialogFormInline,
    handleSaveDetail
  };
}
