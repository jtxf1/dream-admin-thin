import { message } from "@/utils/message";
import type { PaginationProps } from "@pureadmin/table";
import { reactive, ref, onMounted, computed } from "vue";
import { useI18n } from "vue-i18n";
import type {
  FormItemProps,
  FormQuery,
  DictDetailProps,
  FormDetailQuery
} from "./types";
import { ElMessageBox } from "element-plus";
import { CRUD } from "@/api/utils";

export function useDept() {
  const { t } = useI18n();
  //查询条件
  const formQuery = reactive<FormQuery>({ sort: "id,asc" });
  const formQuery1 = reactive<FormDetailQuery>({ sort: "id,asc" });
  /** 请求URL */
  const crudURL = "dict";
  const crudDictDetailURL = "dictDetail";
  /** 新增编辑内容渲染 */
  const formRef = ref();
  /** 表格数据 */
  const dataList = reactive([]);
  const dataListDictDetail = reactive([]);
  /** 表格加载状态 */
  const loading = ref(true);
  /** 多选选中的数据 */
  const multipleSelection = ref([]);
  /** 字典列表 */
  const dictsDetails = ref([]);

  /** 分页配置 */
  const pagination = reactive<PaginationProps>({
    total: 10,
    pageSize: 10,
    pageSizes: [10, 20, 50],
    currentPage: 1,
    align: "left"
  });
  /** 分页配置 */
  const paginationDictDetail = reactive<PaginationProps>({
    total: 10,
    pageSize: 10,
    pageSizes: [10, 20, 50],
    currentPage: 1,
    align: "left"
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
   * 重置函数
   * @param formEl form对象
   */
  const resetForm = formEl => {
    if (!formEl) return;
    formEl.resetFields();
    onSearch();
  };

  /**
   * 加载数据
   */
  async function onSearch() {
    loading.value = true;
    try {
      dataList.splice(0, dataList.length);
      const res = await CRUD.get<FormQuery, FormItemProps>(crudURL, {
        params: formQuery
      });
      pagination.total = res.data.totalElements;
      dataList.push(...res.data.content);
    } catch (error) {
      message(
        t("pages.system.dict.messages.fetchFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
    } finally {
      loading.value = false;
    }
  }
  async function onSearchDictDetail() {
    loading.value = true;
    try {
      dataListDictDetail.splice(0, dataListDictDetail.length);
      const res = await CRUD.get<DictDetailProps, FormQuery>(
        crudDictDetailURL,
        {
          params: formQuery1
        }
      );
      paginationDictDetail.total = res.data.totalElements;
      dataListDictDetail.push(...res.data.content);
    } catch (error) {
      message(
        t("pages.system.dict.messages.fetchDetailFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
    } finally {
      loading.value = false;
    }
  }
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
   * 删除函数
   * @param row 删除的数据
   */
  async function handleDelete(row) {
    try {
      await CRUD.delete(crudURL, {
        data: [row.id]
      });
      message(
        t("pages.system.dict.messages.deleteSuccess", { name: row.name }),
        { type: "success" }
      );
      onSearch();
    } catch (error) {
      message(
        t("pages.system.dict.messages.deleteFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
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
  /**
   * 删除函数
   * @param row 删除的数据
   */
  async function handleDelete1(row) {
    try {
      await CRUD.delete(crudDictDetailURL + "/" + row.id);
      message(
        t("pages.system.dict.messages.deleteDetailSuccess", {
          name: row.label
        }),
        {
          type: "success"
        }
      );
      onSearchDictDetail();
    } catch (error) {
      message(
        t("pages.system.dict.messages.deleteDetailFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
    }
  }

  async function deleteAll() {
    try {
      await ElMessageBox.confirm(
        t("pages.system.dict.dialogs.deleteSelectedConfirm", {
          count: multipleSelection.value.length
        }),
        t("common.systemTip"),
        {
          confirmButtonText: t("common.ok"),
          cancelButtonText: t("common.cancel"),
          type: "warning",
          dangerouslyUseHTMLString: true,
          draggable: true
        }
      );

      await CRUD.delete(crudURL, {
        data: multipleSelection.value.map(dept => dept.id)
      });
      message(t("pages.system.dict.messages.deleteSelectedSuccess"), {
        type: "success"
      });
      onSearch();
    } catch (error) {
      // 用户取消操作
      if (error !== "cancel") {
        message(
          t("pages.system.dict.messages.deleteFailed", {
            error: error.message || t("common.messages.unknownError")
          }),
          {
            type: "error"
          }
        );
      }
    }
  }
  const exportClick = async () => {
    try {
      await CRUD.download(crudURL);
      message(t("common.messages.exportSuccess"), {
        type: "success"
      });
    } catch (error) {
      message(
        t("pages.system.dict.messages.exportFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
    }
  };
  /**
   * 分页大小
   * @param val pageSize
   */
  function handleSizeChange(val: number) {
    pagination.pageSize = val;
    formQuery.size = pagination.pageSize;
    onSearch();
  }
  /**
   * 第几页
   * @param val 第几页
   */
  function handleCurrentChange(val: number) {
    pagination.currentPage = val;
    formQuery.page = pagination.currentPage - 1;
    onSearch();
  }
  /**
   * 分页大小
   * @param val pageSize
   */
  function handleSizeChange1(val: number) {
    paginationDictDetail.pageSize = val;
    formQuery1.size = paginationDictDetail.pageSize;
    onSearchDictDetail();
  }
  /**
   * 第几页
   * @param val 第几页
   */
  function handleCurrentChange1(val: number) {
    paginationDictDetail.currentPage = val;
    formQuery1.page = paginationDictDetail.currentPage - 1;
    onSearchDictDetail();
  }
  async function handleRowClick(row: any) {
    loading.value = true;
    try {
      formQuery1.sort = "dictSort,asc;dict_id,asc";
      formQuery1.id = row.id;

      dataListDictDetail.splice(0, dataListDictDetail.length);
      const res = await CRUD.get<DictDetailProps, FormDetailQuery>(
        crudDictDetailURL,
        {
          params: formQuery1
        }
      );
      paginationDictDetail.total = res.data.totalElements;
      dataListDictDetail.push(...res.data.content);
    } catch (error) {
      message(
        t("pages.system.dict.messages.fetchDetailFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
    } finally {
      loading.value = false;
    }
  }

  /**
   * 多选
   * @param val 选中的数据
   */
  const handleSelectionChange = val => {
    multipleSelection.value = val;
  };
  /** 页面初始化完成执行的函数 */
  onMounted(() => {
    onSearch();
  });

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
