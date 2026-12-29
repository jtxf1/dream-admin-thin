import editForm from "../form.vue";
import logsList from "../logs.vue";
import { message } from "@/utils/message";
import { addDialog } from "@/components/ReDialog";
import { ref, h, computed } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps, FormQuery } from "./types";
import { ElMessageBox } from "element-plus";
import { CRUD } from "@/api/utils";
import { createIndexMethod } from "@/utils/tableColumns";
import { useCrudTable } from "@/hooks/useCrudTable";

export function useJobs() {
  const { t } = useI18n();
  /** 请求URL */
  const crudURL = "jobs";
  /** 新增编辑内容渲染 */
  const formRef = ref();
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
    createQuery: () => ({ sort: "id,asc" }) as FormQuery,
    fetchFailedText: t("pages.system.jobs.messages.fetchFailed", {
      error: t("common.messages.unknownError")
    }),
    deleteFailedText: t("pages.system.jobs.messages.deleteFailed", {
      error: t("common.messages.unknownError")
    }),
    batchDeleteFailedText: t("pages.system.jobs.messages.deleteFailed", {
      error: t("common.messages.unknownError")
    }),
    exportFailedText: t("pages.system.jobs.messages.exportFailed", {
      error: t("common.messages.unknownError")
    }),
    batchConfirm: {
      content: count =>
        t("pages.system.jobs.dialogs.deleteSelectedConfirm", { count }),
      title: t("common.systemTip"),
      confirmButtonText: t("common.ok"),
      cancelButtonText: t("common.cancel")
    },
    deleteSuccessText: ({ row }) =>
      row
        ? t("pages.system.jobs.messages.deleteSuccess", {
            name: row.jobName
          })
        : t("pages.system.jobs.messages.deleteSelectedSuccess")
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
