import editForm from "../form.vue";
import { message } from "@/utils/message";
import { addDialog } from "@/components/ReDialog";
import { reactive, ref, onMounted, h, computed } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps, FormQuery } from "./types";
import { usePublicHooks } from "@/utils/theme";
import { ElMessageBox } from "element-plus";
import { CRUD, pagination } from "@/api/utils";
import { getDictDetail } from "@/api/system/dict";
import { PageQuery } from "@/utils/http/ApiAbstract";

export function useDept() {
  const { t } = useI18n();
  //查询条件
  const formQuery = reactive<FormQuery>(new PageQuery());
  /** 请求URL */
  const crudURL = "job";
  /** 新增编辑内容渲染 */
  const formRef = ref();
  /** 表格数据 */
  const dataList = reactive([]);
  /** 表格加载状态 */
  const loading = ref(true);
  /** 多选选中的数据 */
  const multipleSelection = ref([]);
  const { switchStyle } = usePublicHooks();
  /** 字典列表 */
  const dictsDetails = ref([]);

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
      // 先获取字典数据
      await getDictDetails("job_status");

      // 数据格式验证
      if (!formQuery) {
        message(t("pages.system.job.messages.invalidParams"), {
          type: "error"
        });
        return;
      }

      formQuery.page = pagination.currentPage - 1;
      formQuery.size = pagination.pageSize;
      dataList.splice(0, dataList.length);

      const res = await CRUD.get<FormQuery, FormItemProps>(crudURL, {
        params: formQuery
      });

      // 数据格式验证
      if (!res || !res.data || !Array.isArray(res.data.content)) {
        message(t("pages.system.job.messages.invalidResponse"), {
          type: "error"
        });
        console.error("返回数据格式错误:", res);
        return;
      }

      // 空数据处理
      if (res.data.content.length === 0) {
        message(t("pages.system.job.messages.noData"), { type: "info" });
      }

      pagination.total = res.data.totalElements;
      dataList.push(...res.data.content);
    } catch (error) {
      message(
        t("pages.system.job.messages.fetchFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
      console.error("获取岗位数据失败:", error);
      // 错误恢复：使用缓存数据或默认数据
      if (dataList.length === 0) {
        dataList.splice(0, dataList.length);
        pagination.total = 0;
      }
    } finally {
      loading.value = false;
    }
  }
  /**
   * 新增修改函数
   * @param mode 模式：add 新增 / edit 编辑
   * @param row 数据
   */
  function openDialog(mode: "add" | "edit" = "add", row?: FormItemProps) {
    const isEdit = mode === "edit";
    const formInline = {
      id: row?.id,
      name: row?.name ?? "",
      jobSort: row?.jobSort ?? 0,
      enabled: row?.enabled ?? false,
      dictsDetails: dictsDetails.value ?? []
    };
    addDialog({
      title: isEdit
        ? t("pages.system.job.dialogs.editTitle")
        : t("pages.system.job.dialogs.addTitle"),
      props: {
        formInline: formInline
      },
      width: "40%",
      draggable: true,
      fullscreenIcon: true,
      closeOnClickModal: false,
      contentRenderer: () =>
        h(editForm, { ref: formRef, formInline: formInline }),
      beforeSure: async (done, { options }) => {
        const FormRef = formRef.value.getRef();
        const curData = options.props.formInline as FormItemProps;
        try {
          const valid = await new Promise(resolve => {
            FormRef.validate(valid => resolve(valid));
          });
          if (valid) {
            // 表单规则校验通过
            if (!isEdit) {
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
              isEdit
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
            done(); // 关闭弹框
            onSearch(); // 刷新表格数据
          }
        } catch (error) {
          message(
            t("common.messages.operationFailed", {
              error: error.message || t("common.messages.unknownError")
            }),
            {
              type: "error"
            }
          );
        }
      }
    });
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
        t("pages.system.job.messages.deleteSuccess", { name: row.name }),
        {
          type: "success"
        }
      );
      onSearch();
    } catch (error) {
      message(
        t("pages.system.job.messages.deleteFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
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

  async function deleteAll() {
    try {
      await ElMessageBox.confirm(
        t("pages.system.job.dialogs.deleteSelectedConfirm", {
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
      message(t("pages.system.job.messages.deleteSelectedSuccess"), {
        type: "success"
      });
      onSearch();
    } catch (error) {
      // 用户取消操作
      if (error !== "cancel") {
        message(
          t("pages.system.job.messages.deleteFailed", {
            error: error.message || t("common.messages.unknownError")
          }),
          {
            type: "error"
          }
        );
      }
    }
  }
  /**
   * 下载表格数据
   */
  const exportClick = async () => {
    try {
      await CRUD.download(crudURL);
      message(t("common.messages.exportSuccess"), {
        type: "success"
      });
    } catch (error) {
      message(
        t("pages.system.job.messages.exportFailed", {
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
    exportClick
  };
}
