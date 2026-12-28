import editForm from "../form.vue";
import upload from "../upload.vue";
import { message } from "@/utils/message";
import { addDialog } from "@/components/ReDialog";
import { computed, reactive, ref, onMounted, h } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps, FormQuery } from "./types";
import { ElMessageBox } from "element-plus";
import { PageQuery } from "@/utils/http/ApiAbstract";
import { CRUD, pagination } from "@/api/utils";

export function useStorage() {
  const { t } = useI18n();
  //查询条件
  const formQuery = reactive<FormQuery>(new PageQuery());
  /** 请求URL */
  const crudURL = "localStorage";
  /** 新增编辑内容渲染 */
  const formRef = ref();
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
      type: "selection"
    },
    {
      label: t("pages.sysTools.storage.fields.name"),
      prop: "name",
      minWidth: 70,
      cellRenderer: scope => (
        <el-tooltip
          class="box-item"
          effect="dark"
          content={scope.row.path}
          placement="top"
        >
          <el-link href={scope.row.path} type="primary" target="_blank">
            {scope.row.name}
          </el-link>
        </el-tooltip>
      )
    },
    {
      label: t("pages.sysTools.storage.fields.image"),
      slot: "image"
    },
    {
      label: t("pages.sysTools.storage.fields.suffix"),
      prop: "suffix",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.storage.fields.type"),
      prop: "type",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.storage.fields.size"),
      prop: "size",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.storage.fields.createBy"),
      prop: "createBy",
      minWidth: 70
    },
    {
      label: t("common.createDate"),
      prop: "createTime",
      minWidth: 70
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
      await CRUD.get<FormQuery, FormItemProps>(crudURL, {
        params: formQuery
      })
        .then(res => {
          if (res && res.data) {
            pagination.total = res.data.totalElements || 0;
            if (Array.isArray(res.data.content)) {
              dataList.push(...res.data.content);
            }
          }
        })
        .catch(error => {
          message(t("common.messages.loadFailed"), {
            type: "error"
          });
          console.error("加载数据失败:", error);
        });
    } catch (error) {
      message(t("common.messages.loadFailed"), {
        type: "error"
      });
      console.error("加载数据失败:", error);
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
      realName: row?.realName || "",
      name: row?.name || "",
      suffix: row?.suffix || "",
      path: row?.path || "",
      type: row?.type || "",
      size: row?.size || ""
    };
    addDialog({
      title: t(
        mode === "add"
          ? "pages.sysTools.storage.dialogs.addTitle"
          : "pages.sysTools.storage.dialogs.editTitle"
      ),
      props: {
        formInline: formInline
      },
      width: "40%",
      draggable: true,
      fullscreenIcon: true,
      closeOnClickModal: false,
      popconfirm: {
        title: t(
          mode === "add"
            ? "pages.sysTools.storage.dialogs.confirmAdd"
            : "pages.sysTools.storage.dialogs.confirmEdit"
        )
      },
      contentRenderer: () =>
        h(editForm, { ref: formRef, formInline: formInline }),
      beforeSure: (done, { options }) => {
        if (!formRef.value) return;
        const FormRef = formRef.value.getRef();
        if (!FormRef) return;
        const curData = options.props.formInline as FormItemProps;
        if (!curData) return;
        function chores() {
          message(
            t(
              mode === "add"
                ? "pages.sysTools.storage.messages.addSuccess"
                : "pages.sysTools.storage.messages.editSuccess",
              {
                name:
                  curData.name || t("pages.sysTools.storage.messages.unknown")
              }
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
                .catch(error => {
                  message(t("pages.sysTools.storage.messages.addFailed"), {
                    type: "error"
                  });
                  console.error("新增数据失败:", error);
                });
            } else if (mode === "edit") {
              CRUD.put<FormItemProps, FormItemProps>(crudURL, {
                data: curData
              })
                .then(() => chores())
                .catch(error => {
                  message(t("pages.sysTools.storage.messages.editFailed"), {
                    type: "error"
                  });
                  console.error("编辑数据失败:", error);
                });
            }
          }
        });
      }
    });
  }
  function formUpload(
    title = t("pages.sysTools.storage.dialogs.uploadTitle"),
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
      contentRenderer: () => h(upload, { ref: null, formInline: formInline })
    });
  }
  /**
   * 删除函数
   * @param row 删除的数据
   */
  function handleDelete(row: FormItemProps) {
    if (!row || !row.id) return;
    CRUD.delete(crudURL, {
      data: [row.id]
    })
      .then(() => {
        message(
          t("pages.sysTools.storage.messages.deleteSuccess", {
            name: row.name || t("pages.sysTools.storage.messages.unknown")
          }),
          {
            type: "success"
          }
        );
        onSearch();
      })
      .catch(error => {
        message(t("pages.sysTools.storage.messages.deleteFailed"), {
          type: "error"
        });
        console.error("删除数据失败:", error);
      });
  }

  async function deleteAll() {
    if (!multipleSelection.value || multipleSelection.value.length === 0)
      return;
    ElMessageBox.confirm(
      t("pages.sysTools.storage.messages.batchDeleteConfirm", {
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
      const ids = multipleSelection.value
        .filter(item => item && item.id)
        .map(item => item.id);
      if (ids.length > 0) {
        CRUD.delete(crudURL, {
          data: ids
        })
          .then(() => {
            message(t("pages.sysTools.storage.messages.batchDeleteSuccess"), {
              type: "success"
            });
            onSearch();
          })
          .catch(error => {
            message(t("pages.sysTools.storage.messages.batchDeleteFailed"), {
              type: "error"
            });
            console.error("批量删除数据失败:", error);
          });
      }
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
      message(t("pages.sysTools.storage.messages.exportFailed"), {
        type: "error"
      });
      console.error("导出数据失败:", error);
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
    exportClick,
    formUpload
  };
}
