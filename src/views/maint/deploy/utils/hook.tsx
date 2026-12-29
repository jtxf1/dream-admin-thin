import editForm from "../form.vue";
import upload from "../upload.vue";
import history from "../../history/index.vue";
import { message } from "@/utils/message";
import { addDialog } from "@/components/ReDialog";
import { computed, reactive, ref, onMounted, h } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps, FormQuery } from "./types";
import { CRUD } from "@/api/utils";
import { useCrudTable } from "@/hooks/useCrudTable";
import { useCrudDialog } from "@/hooks/useCrudDialog";

export function useDeploy() {
  const { t } = useI18n();
  /** 请求URL */
  const crudURL = "deploy";
  const appURL = "app";
  const serverURL = "serverDeploy";
  /** 新增编辑弹窗 */
  const { openDialog: openCrudDialog } = useCrudDialog<FormItemProps>();
  /** 新增编辑内容渲染 */
  const formRef = ref();
  const appList = reactive([]);
  const serverList = reactive([]);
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
        t("pages.maint.deploy.dialogs.deleteSelectedConfirm", { count }),
      title: t("common.systemTip"),
      confirmButtonText: t("common.ok"),
      cancelButtonText: t("common.cancel")
    },
    deleteSuccessText: ({ row }) =>
      row
        ? t("pages.maint.deploy.messages.deleted", {
            name: (row as FormItemProps & { name?: string }).name
          })
        : t("pages.maint.deploy.messages.deletedSelected")
  });
  /**
   * 定义表头和数据格式
   */
  const columns = computed<TableColumnList>(() => [
    {
      type: "selection"
    },
    {
      label: t("pages.maint.deploy.fields.appName"),
      prop: "app.name",
      minWidth: 70
    },
    {
      label: t("pages.maint.deploy.fields.serverList"),
      prop: "servers",
      minWidth: 70
    },
    {
      label: t("pages.maint.deploy.fields.deployDate"),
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
   * @param mode 模式
   * @param row 数据
   */
  function openDialog(mode: "add" | "edit" = "add", row?: FormItemProps) {
    const formInline = {
      id: row?.id,
      version: row?.version,
      servers: row?.servers,
      app: row?.app,
      deploys: serverList,
      appList: appList,
      createTime: row?.createTime,
      appId: row?.app?.id,
      deployIds: row?.deploys?.map(server => server.id)
    };
    const title =
      mode === "add"
        ? t("pages.maint.deploy.dialogs.addTitle")
        : t("pages.maint.deploy.dialogs.editTitle");
    const confirmTitle =
      mode === "add"
        ? t("pages.maint.deploy.dialogs.addConfirm")
        : t("pages.maint.deploy.dialogs.editConfirm");
    openCrudDialog({
      title,
      formInline,
      component: editForm,
      width: "40%",
      confirmTitle,
      failedText: t(
        mode === "add"
          ? "common.messages.addFailed"
          : "common.messages.editFailed"
      ),
      onSubmit: async (curData, formInstance) => {
        const valid = await formInstance?.validate().catch(() => false);
        if (!valid) return false;
        if (mode === "add") {
          await CRUD.post<FormItemProps, FormItemProps>(crudURL, {
            data: {
              app: { id: curData.appId },
              deploys: curData?.deployIds?.map(num => ({ id: num }))
            }
          });
        } else if (mode === "edit") {
          await CRUD.put<FormItemProps, FormItemProps>(crudURL, {
            data: {
              id: curData.id,
              app: { id: curData.appId },
              deploys: curData?.deployIds?.map(num => ({ id: num }))
            }
          });
        }
        message(
          t(
            mode === "add"
              ? "pages.maint.deploy.messages.addSuccess"
              : "pages.maint.deploy.messages.editSuccess",
            { name: curData?.app?.name }
          ),
          {
            type: "success"
          }
        );
        onSearch();
      }
    });
  }
  /**
   * 系统还原
   * @param title 标题
   * @param row 数据
   */
  function serverReduction(
    title = t("pages.maint.deploy.actions.systemRestore"),
    row?: FormItemProps
  ) {
    const formInline = {
      id: row?.id + ""
    };
    addDialog({
      title: `${title}`,
      props: {
        formInline: formInline
      },
      width: "40%",
      draggable: true,
      fullscreenIcon: true,
      closeOnClickModal: false,
      popconfirm: {
        title: t("pages.maint.deploy.dialogs.restoreConfirm")
      },
      contentRenderer: () =>
        h(history, { ref: formRef, formInline: formInline }),
      beforeSure: (done, { options }) => {
        const FormRef = formRef.value.getRef();
        const curData = options.props.formInline as FormItemProps;
        if (
          FormRef === null ||
          FormRef === undefined ||
          FormRef?.id === null ||
          FormRef?.id === undefined
        ) {
          message(t("pages.maint.deploy.messages.selectDataRequired"), {
            type: "error"
          });
        } else {
          function chores() {
            message(
              t("pages.maint.deploy.messages.restoreSuccess", {
                name: curData?.app?.name
              }),
              {
                type: "success"
              }
            );
            done(); // 关闭弹框
            onSearch(); // 刷新表格数据
          }
          CRUD.post<FormItemProps, FormItemProps>(
            crudURL + "/serverReduction",
            {
              data: FormRef
            }
          )
            .then(() => chores())
            .catch(() => {
              message(t("pages.maint.deploy.messages.restoreFailed"), {
                type: "error"
              });
            });
        }
      }
    });
  }
  /**
   * 状态查询
   * @param row 要查询的数据
   */
  function serverStatus(row) {
    CRUD.post(crudURL + "/serverStatus", {
      data: row
    })
      .then(req => {
        message(
          t("pages.maint.deploy.messages.statusResult", {
            name: row?.app?.name,
            status: req?.data
          }),
          {
            type: "success"
          }
        );
      })
      .catch(() => {
        message(
          t("pages.maint.deploy.messages.statusFailed", {
            name: row?.app?.name
          }),
          {
            type: "error"
          }
        );
      });
  }
  /**
   * 启动
   * @param row 要启动的数据
   */
  function startServer(row) {
    CRUD.post(crudURL + "/startServer", {
      data: row
    })
      .then(() => {
        message(
          t("pages.maint.deploy.messages.startSuccess", {
            name: row?.app?.name
          }),
          {
            type: "success"
          }
        );
      })
      .catch(req => {
        message(
          t("pages.maint.deploy.messages.startFailed", {
            name: row?.app?.name,
            error: req?.data
          }),
          {
            type: "error"
          }
        );
      });
  }
  /**
   * 停止
   * @param row 要停止的数据
   */
  function stopServer(row) {
    CRUD.post(crudURL + "/stopServer", {
      data: row
    })
      .then(() => {
        message(
          t("pages.maint.deploy.messages.stopSuccess", {
            name: row?.app?.name
          }),
          {
            type: "success"
          }
        );
      })
      .catch(req => {
        message(
          t("pages.maint.deploy.messages.stopFailed", {
            name: row?.app?.name,
            error: req?.data
          }),
          {
            type: "error"
          }
        );
      });
  }

  function formUpload(
    title = t("pages.maint.deploy.actions.runScript"),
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
  /** 页面初始化完成执行的函数 */
  onMounted(() => {
    appList.splice(0, appList.length);
    CRUD.get(appURL)
      .then(res => {
        appList.push(...res.data.content);
      })
      .catch(() => {
        message(t("pages.maint.deploy.messages.fetchAppListFailed"), {
          type: "error"
        });
      });
    serverList.splice(0, serverList.length);
    CRUD.get(serverURL)
      .then(res => {
        serverList.push(...res.data.content);
      })
      .catch(() => {
        message(t("pages.maint.deploy.messages.fetchServerListFailed"), {
          type: "error"
        });
      });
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
    serverStatus,
    startServer,
    stopServer,
    formUpload,
    serverReduction
  };
}
