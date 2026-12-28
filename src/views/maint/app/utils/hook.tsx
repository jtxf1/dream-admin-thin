import editForm from "../form.vue";
import { message } from "@/utils/message";
import { addDialog } from "@/components/ReDialog";
import { computed, reactive, ref, onMounted, h } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps, FormQuery } from "./types.ts";
import { ElMessageBox } from "element-plus";
import { PageQuery } from "@/utils/http/ApiAbstract";
import { CRUD, pagination } from "@/api/utils";

export function useApp() {
  const { t } = useI18n();
  //查询条件
  const formQuery = reactive<FormQuery>(new PageQuery());
  /** 请求URL */
  const crudURL = "app";
  /** 新增编辑内容渲染 */
  const formRef = ref();
  /** 表格数据 */
  const dataList = reactive([]);
  /** 表格加载状态 */
  const loading = ref(true);
  /** 多选选中的数据 */
  const multipleSelection = ref([]);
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
      label: t("pages.maint.app.fields.name"),
      prop: "name",
      minWidth: 70
    },
    {
      label: t("pages.maint.app.fields.port"),
      prop: "port",
      minWidth: 70
    },
    {
      label: t("pages.maint.app.fields.uploadPath"),
      prop: "uploadPath",
      minWidth: 70
    },
    {
      label: t("pages.maint.app.fields.deployPath"),
      prop: "deployPath",
      minWidth: 70
    },
    {
      label: t("pages.maint.app.fields.backupPath"),
      prop: "backupPath",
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
  function openDialog(
    mode: "add" | "edit" | "copy" = "add",
    row?: FormItemProps
  ) {
    const isCopy = mode === "copy";
    const formInline = {
      id: isCopy ? null : row?.id,
      version: isCopy ? null : row?.version,
      name: isCopy ? null : row?.name,
      uploadPath: row?.uploadPath,
      deployPath: row?.deployPath,
      backupPath: row?.backupPath,
      port: row?.port,
      startScript: isCopy ? null : row?.startScript,
      deployScript: isCopy ? null : row?.deployScript
    };
    const title =
      mode === "add"
        ? t("pages.maint.app.dialogs.addTitle")
        : mode === "edit"
          ? t("pages.maint.app.dialogs.editTitle")
          : t("pages.maint.app.dialogs.copyTitle");
    const confirmTitle =
      mode === "add"
        ? t("pages.maint.app.dialogs.addConfirm")
        : mode === "edit"
          ? t("pages.maint.app.dialogs.editConfirm")
          : t("pages.maint.app.dialogs.copyConfirm");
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
                ? "pages.maint.app.messages.addSuccess"
                : "pages.maint.app.messages.editSuccess",
              { name: curData.name }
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
                .catch(() => {
                  message(t("common.messages.addFailed"), {
                    type: "error"
                  });
                });
            } else if (mode === "edit") {
              CRUD.put<FormItemProps, FormItemProps>(crudURL, {
                data: curData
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
   * 删除函数
   * @param row 删除的数据
   */
  function handleDelete(row) {
    CRUD.delete(crudURL, {
      data: [row.id]
    })
      .then(() => {
        message(t("pages.maint.app.messages.deleted", { name: row.name }), {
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
      t("pages.maint.app.dialogs.deleteSelectedConfirm", {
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
          message(t("pages.maint.app.messages.deletedSelected"), {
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
