import { message } from "@/utils/message";
import { computed, reactive, ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps, FormQuery } from "./types";
import { ElMessageBox } from "element-plus";
import { PageQuery } from "@/utils/http/ApiAbstract";
import { CRUD, pagination } from "@/api/utils";

export function useHistory(formInline) {
  const { t } = useI18n();
  //查询条件
  const formQuery = reactive<FormQuery>(new PageQuery());
  /** 请求URL */
  const crudURL = "deployHistory";
  /** 表格数据 */
  const dataList = reactive([]);
  /** 表格加载状态 */
  const loading = ref(true);
  /** 多选选中的数据 */
  const multipleSelection = ref([]);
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
    dataList.splice(0, dataList.length);
    try {
      const res = await CRUD.get<FormQuery, FormItemProps>(crudURL, {
        params: formQuery
      });
      pagination.total = res.data.totalElements;
      dataList.push(...res.data.content);
    } catch (error) {
      message(t("common.messages.fetchFailed"), {
        type: "error"
      });
      console.error(error.message);
    } finally {
      loading.value = false;
    }
  }
  /**
   * 删除函数
   * @param row 删除的数据
   */
  function handleDelete(row) {
    CRUD.delete(crudURL, {
      data: [row.id]
    })
      .then(() => {
        message(t("pages.maint.history.messages.deleted", { name: row.name }), {
          type: "success"
        });
        onSearch();
      })
      .catch(() => {
        message(t("common.messages.deleteFailed"), {
          type: "error"
        });
      });
  }

  async function deleteAll() {
    ElMessageBox.confirm(
      t("pages.maint.history.dialogs.deleteSelectedConfirm", {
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
    ).then(() => {
      CRUD.delete(crudURL, {
        data: multipleSelection.value.map(dept => dept.id)
      })
        .then(() => {
          message(t("pages.maint.history.messages.deletedSelected"), {
            type: "success"
          });
          onSearch();
        })
        .catch(() => {
          message(t("common.messages.deleteFailed"), {
            type: "error"
          });
        });
    });
  }
  /**
   * 下载表格数据
   */
  const exportClick = async () => {
    try {
      CRUD.download(crudURL);
      message(t("common.messages.exportSuccess"), {
        type: "success"
      });
    } catch (error) {
      message(t("common.messages.exportFailed"), {
        type: "error"
      });
      console.error(error.message);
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
