import editForm from "../form.vue";
import upload from "../upload.vue";
import history from "../../history/index.vue";
import { message } from "@/utils/message";
import { addDialog } from "@/components/ReDialog";
import { computed, reactive, ref, onMounted, h } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps, FormQuery } from "./types";
import { ElMessageBox } from "element-plus";
import { PageQuery } from "@/utils/http/ApiAbstract";
import { CRUD, pagination } from "@/api/utils";

export function useDeploy() {
  const { t } = useI18n();
  //查询条件
  const formQuery = reactive<FormQuery>(new PageQuery());
  /** 请求URL */
  const crudURL = "deploy";
  const appURL = "app";
  const serverURL = "serverDeploy";
  /** 新增编辑内容渲染 */
  const formRef = ref();
  /** 表格数据 */
  const dataList = reactive([]);
  const appList = reactive([]);
  const serverList = reactive([]);
  /** 表格加载状态 */
  const loading = ref(true);
  /** 多选选中的数据 */
  const multipleSelection = ref([]);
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
    addDialog({
      title,
      props: {
        formInline: formInline
      },
      width: "40%",
      draggable: true,
      fullscreenIcon: true,
      closeOnClickModal: false,
      popconfirm: { title: confirmTitle },
      contentRenderer: () =>
        h(editForm, { ref: formRef, formInline: formInline }),
      beforeSure: (done, { options }) => {
        const FormRef = formRef.value.getRef();
        const curData = options.props.formInline as FormItemProps;
        function chores() {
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
          done(); // 关闭弹框
          onSearch(); // 刷新表格数据
        }
        FormRef.validate(valid => {
          if (valid) {
            // 表单规则校验通过
            if (mode === "add") {
              // 实际开发先调用新增接口，再进行下面操作
              CRUD.post<FormItemProps, FormItemProps>(crudURL, {
                data: {
                  app: { id: curData.appId },
                  deploys: curData?.deployIds?.map(num => ({ id: num }))
                }
              })
                .then(() => chores())
                .catch(() => {
                  message(t("common.messages.addFailed"), {
                    type: "error"
                  });
                });
            } else if (mode === "edit") {
              CRUD.put<FormItemProps, FormItemProps>(crudURL, {
                data: {
                  id: curData.id,
                  app: { id: curData.appId },
                  deploys: curData?.deployIds?.map(num => ({ id: num }))
                }
              })
                .then(() => chores())
                .catch(() => {
                  message(t("common.messages.editFailed"), {
                    type: "error"
                  });
                });
            }
          }
        });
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
   * 删除函数
   * @param row 删除的数据
   */
  function handleDelete(row) {
    CRUD.delete(crudURL, {
      data: [row.id]
    })
      .then(() => {
        message(t("pages.maint.deploy.messages.deleted", { name: row.name }), {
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
      t("pages.maint.deploy.dialogs.deleteSelectedConfirm", {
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
          message(t("pages.maint.deploy.messages.deletedSelected"), {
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
    onSearch();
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
