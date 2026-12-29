import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { message } from "@/utils/message";
import { usePublicHooks } from "@/utils/theme";
import { ElMessageBox } from "element-plus";
import { CRUD } from "@/api/utils";
import { getDictDetail } from "@/api/system/dict";
import type { FormItemProps, FormQuery } from "./types";
import { createIndexMethod } from "@/utils/tableColumns";
import { useCrudTable } from "@/hooks/useCrudTable";

export function useDept() {
  const { t } = useI18n();
  /** 请求URL */
  const crudURL = "job";
  /** 新增编辑内容渲染 */
  const formRef = ref();
  const { switchStyle } = usePublicHooks();
  /** 字典列表 */
  const dictsDetails = ref([]);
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
    fetcher: async ({ params }) => {
      // 先获取字典数据
      await getDictDetails("job_status");

      const res = await CRUD.get<FormItemProps, FormQuery>(crudURL, {
        params
      });

      // 数据格式验证
      if (!res || !res.data || !Array.isArray(res.data.content)) {
        message(t("pages.system.job.messages.invalidResponse"), {
          type: "error"
        });
        console.error("返回数据格式错误:", res);
        return res;
      }

      // 空数据处理
      if (res.data.content.length === 0) {
        message(t("pages.system.job.messages.noData"), { type: "info" });
      }

      return res;
    },
    buildParams: (query, page) => {
      query.page = (page.currentPage ?? 1) - 1;
      query.size = page.pageSize ?? 10;
      return query;
    },
    fetchFailedText: t("pages.system.job.messages.fetchFailed", {
      error: t("common.messages.unknownError")
    }),
    deleteFailedText: t("pages.system.job.messages.deleteFailed", {
      error: t("common.messages.unknownError")
    }),
    batchDeleteFailedText: t("pages.system.job.messages.deleteFailed", {
      error: t("common.messages.unknownError")
    }),
    exportFailedText: t("pages.system.job.messages.exportFailed", {
      error: t("common.messages.unknownError")
    }),
    batchConfirm: {
      content: count =>
        t("pages.system.job.dialogs.deleteSelectedConfirm", { count }),
      title: t("common.systemTip"),
      confirmButtonText: t("common.ok"),
      cancelButtonText: t("common.cancel")
    },
    deleteSuccessText: ({ row }) =>
      row
        ? t("pages.system.job.messages.deleteSuccess", { name: row.name })
        : t("pages.system.job.messages.deleteSelectedSuccess")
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
      label: t("pages.system.job.fields.name"),
      prop: "name",
      width: 180,
      align: "left"
    },
    {
      label: t("common.sort"),
      prop: "jobSort",
      minWidth: 70
    },
    {
      label: t("common.status"),
      prop: "enabled",
      minWidth: 100,
      cellRenderer: scope => (
        <el-switch
          v-model={scope.row.enabled}
          size={scope.props.size === "small" ? "small" : "default"}
          style={switchStyle.value}
          inline-prompt
          active-value={dictsDetails?.value[0]?.value === "true"}
          inactive-value={dictsDetails.value[1]?.value === "true"}
          active-text={dictsDetails.value[0]?.label}
          inactive-text={dictsDetails.value[1]?.label}
          onChange={() => onChange(scope as any)}
        />
      )
    },
    {
      label: t("common.createTime"),
      minWidth: 200,
      prop: "createTime"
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
  const dialogFormInline = ref<FormItemProps>({} as FormItemProps);
  let isEditMode = false;

  function openDialog(mode: "add" | "edit" = "add", row?: FormItemProps) {
    isEditMode = mode === "edit";
    dialogTitle.value = isEditMode
      ? t("pages.system.job.dialogs.editTitle")
      : t("pages.system.job.dialogs.addTitle");
    dialogFormInline.value = {
      id: row?.id,
      name: row?.name ?? "",
      jobSort: row?.jobSort ?? 0,
      enabled: row?.enabled ?? false,
      dictsDetails: dictsDetails.value ?? []
    };
    dialogVisible.value = true;
  }

  async function handleSave() {
    const FormRef = formRef.value?.getRef();
    const curData = dialogFormInline.value;
    try {
      const valid = await FormRef?.validate().catch(() => false);
      if (!valid) return;
      dialogLoading.value = true;
      if (!isEditMode) {
        await CRUD.post<FormItemProps, FormItemProps>(crudURL, {
          data: {
            name: curData.name,
            enabled: curData.enabled,
            jobSort: curData.jobSort
          }
        });
      } else {
        await CRUD.put<FormItemProps, FormItemProps>(crudURL, {
          data: curData
        });
      }
      message(
        isEditMode
          ? t("pages.system.job.messages.editSuccess", {
              name: curData.name
            })
          : t("pages.system.job.messages.addSuccess", {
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
   * 状态: 停用 启用
   * @param row   表数据
   * @param index 数据索引
   *
   */
  async function onChange({ row }) {
    try {
      await ElMessageBox.confirm(
        t("pages.system.job.dialogs.statusConfirm", {
          action: !row.enabled ? t("common.disable") : t("common.enable"),
          name: row.name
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

      await CRUD.put<FormItemProps, FormItemProps>(crudURL, {
        data: row
      });
      message(t("pages.system.job.messages.statusUpdateSuccess"), {
        type: "success"
      });
    } catch (error) {
      // 用户取消操作
      if (error !== "cancel") {
        message(
          t("pages.system.job.messages.statusUpdateFailed", {
            error: error.message || t("common.messages.unknownError")
          }),
          {
            type: "error"
          }
        );
      }
      // 恢复原状态
      row.enabled = !row.enabled;
    }
  }

  /** 字典查询 */
  async function getDictDetails(name) {
    try {
      const data = await getDictDetail(name);
      dictsDetails.value = data.data.content;
    } catch (error) {
      message(
        t("pages.system.job.messages.dictFetchFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
      dictsDetails.value = [];
    }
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
    formRef,
    dialogVisible,
    dialogLoading,
    dialogTitle,
    dialogFormInline,
    handleSave
  };
}
