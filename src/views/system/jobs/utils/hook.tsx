import editForm from "../form.vue";
import logsList from "../logs.vue";
import { message } from "@/utils/message";
import { addDialog } from "@/components/ReDialog";
import type { PaginationProps } from "@pureadmin/table";
import { reactive, ref, onMounted, h, computed } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps, FormQuery } from "./types";
import { ElMessageBox } from "element-plus";
import { CRUD } from "@/api/utils";

export function useDept() {
  const { t } = useI18n();
  //查询条件
  const formQuery = reactive<FormQuery>({ sort: "id,asc" });
  /** 请求URL */
  const crudURL = "jobs";
  /** 新增编辑内容渲染 */
  const formRef = ref();
  /** 表格数据 */
  const dataList = reactive([]);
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
      label: t("pages.system.jobs.fields.id"),
      prop: "id",
      minWidth: 40
    },
    {
      label: t("pages.system.jobs.fields.jobName"),
      prop: "jobName",
      minWidth: 70
    },
    {
      label: t("pages.system.jobs.fields.beanName"),
      prop: "beanName",
      minWidth: 70
    },
    {
      label: t("pages.system.jobs.fields.methodName"),
      prop: "methodName",
      minWidth: 70
    },
    {
      label: t("pages.system.jobs.fields.params"),
      prop: "params",
      minWidth: 70
    },
    {
      label: "cron",
      prop: "cronExpression",
      minWidth: 70
    },
    {
      label: t("common.status"),
      prop: "isPause",
      minWidth: 100,
      cellRenderer: scope => (
        <el-switch
          v-model={scope.row.isPause}
          size={scope.props.size === "small" ? "small" : "default"}
          inline-prompt
          active-value={false}
          inactive-value={true}
          active-text={t("common.enable")}
          inactive-text={t("common.disable")}
          onChange={() => onChange(scope as any)}
        />
      )
    },
    {
      label: t("common.remark"),
      prop: "description",
      minWidth: 70
    },
    {
      label: t("pages.system.jobs.fields.personInCharge"),
      prop: "personInCharge",
      minWidth: 70
    },
    {
      label: t("pages.system.jobs.fields.email"),
      prop: "email",
      minWidth: 70
    },
    {
      label: t("pages.system.jobs.fields.subTask"),
      prop: "subTask",
      minWidth: 40
    },
    {
      label: t("pages.system.jobs.fields.pauseAfterFailure"),
      prop: "pauseAfterFailure",
      minWidth: 70,
      cellRenderer: scope => (
        <el-switch
          v-model={scope.row.pauseAfterFailure}
          inline-prompt
          active-value={false}
          inactive-value={true}
          active-text={t("common.enable")}
          inactive-text={t("common.disable")}
          onChange={() => onChange(scope as any)}
        />
      )
    },
    {
      label: t("common.createDate"),
      prop: "createTime",
      minWidth: 110
    },
    {
      label: t("common.operation"),
      fixed: "right",
      width: 200,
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
        t("pages.system.jobs.messages.fetchFailed", {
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
  function openDialog(mode: "add" | "edit" = "add", row?: FormItemProps) {
    const isEdit = mode === "edit";
    addDialog({
      title: isEdit
        ? t("pages.system.jobs.dialogs.editTitle")
        : t("pages.system.jobs.dialogs.addTitle"),
      props: {
        formInline: {
          id: row?.id,
          beanName: row?.beanName,
          cronExpression: row?.cronExpression,
          isPause: row?.isPause ?? false,
          jobName: row?.jobName,
          methodName: row?.methodName,
          params: row?.params,
          description: row?.description,
          personInCharge: row?.personInCharge,
          email: row?.email,
          subTask: row?.subTask,
          pauseAfterFailure: row?.pauseAfterFailure ?? true,
          version: row?.version
        }
      },
      width: "40%",
      draggable: true,
      fullscreenIcon: true,
      closeOnClickModal: false,
      contentRenderer: () => h(editForm, { ref: formRef, formInline: null }),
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
                data: curData
              });
            } else {
              await CRUD.put<FormItemProps, FormItemProps>(crudURL, {
                data: curData
              });
            }
            message(
              isEdit
                ? t("pages.system.jobs.messages.editSuccess", {
                    name: curData.beanName
                  })
                : t("pages.system.jobs.messages.addSuccess", {
                    name: curData.beanName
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
        t("pages.system.jobs.messages.deleteSuccess", { name: row.jobName }),
        {
          type: "success"
        }
      );
      onSearch();
    } catch (error) {
      message(
        t("pages.system.jobs.messages.deleteFailed", {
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
        t("pages.system.jobs.dialogs.deleteSelectedConfirm", {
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
      message(t("pages.system.jobs.messages.deleteSelectedSuccess"), {
        type: "success"
      });
      onSearch();
    } catch (error) {
      // 用户取消操作
      if (error !== "cancel") {
        message(
          t("pages.system.jobs.messages.deleteFailed", {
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
        t("pages.system.jobs.messages.exportFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
    }
  };
  const runTask = async (id: number) => {
    try {
      await CRUD.put(crudURL + "/exec/" + id);
      message(t("pages.system.jobs.messages.runSuccess"), {
        type: "success"
      });
    } catch (error) {
      message(
        t("pages.system.jobs.messages.runFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
    }
  };
  const recoverTask = async (id: number) => {
    try {
      await CRUD.put(crudURL + "/" + id);
      message(t("pages.system.jobs.messages.recoverSuccess"), {
        type: "success"
      });
      onSearch();
    } catch (error) {
      message(
        t("pages.system.jobs.messages.recoverFailed", {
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

  function openLogsDialog() {
    addDialog({
      title: t("pages.system.jobs.dialogs.logsTitle"),
      width: "80%",
      draggable: true,
      fullscreenIcon: true,
      closeOnClickModal: false,
      hideFooter: true,
      contentRenderer: () => h(logsList, { ref: formRef, formInline: null })
    });
  }

  async function onChange({ row }) {
    try {
      await ElMessageBox.confirm(
        t("pages.system.jobs.dialogs.statusConfirm", {
          action: row.isPause ? t("common.enable") : t("common.disable"),
          name: row.jobName
        }),
        t("common.systemTip"),
        {
          confirmButtonText: t("common.confirm"),
          cancelButtonText: t("common.cancel"),
          type: "warning",
          dangerouslyUseHTMLString: true,
          draggable: true
        }
      );

      await CRUD.put<FormItemProps, FormItemProps>(crudURL, {
        data: row
      });
      onSearch();
    } catch (error) {
      // 用户取消操作
      if (error !== "cancel") {
        message(
          t("pages.system.jobs.messages.statusUpdateFailed", {
            error: error.message || t("common.messages.unknownError")
          }),
          {
            type: "error"
          }
        );
      }
      // 恢复原状态
      row.isPause = !row.isPause;
    }
  }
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
    runTask,
    recoverTask,
    openLogsDialog
  };
}
