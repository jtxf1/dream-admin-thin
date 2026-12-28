import editForm from "../form.vue";
import { message } from "@/utils/message";
import { addDialog } from "@/components/ReDialog";
import { computed, reactive, ref, onMounted, h } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps, FormQuery } from "./types";
import { ElMessageBox } from "element-plus";
import { PageQuery } from "@/utils/http/ApiAbstract";
import { CRUD, pagination } from "@/api/utils";

export function useCosBucket() {
  const { t } = useI18n();
  //查询条件
  const formQuery = reactive<FormQuery>(new PageQuery());
  /** 请求URL */
  const crudURL = "cos/bucket";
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
      label: t("pages.sysTools.cos.fields.bucketName"),
      prop: "bucketName",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.cos.fields.ownerName"),
      prop: "ownerName",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.cos.fields.ownerId"),
      prop: "ownerId",
      minWidth: 70
    },
    {
      label: t("common.createTime"),
      prop: "createTime",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.cos.fields.creationDate"),
      prop: "creationDate",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.cos.fields.location"),
      prop: "location",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.cos.fields.bucketType"),
      prop: "bucketType",
      minWidth: 70
    },
    {
      label: t("pages.sysTools.cos.fields.type"),
      prop: "type",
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
      bucketName: row?.bucketName || "",
      ownerName: row?.ownerName || "",
      ownerId: row?.ownerId || "",
      createBy: row?.createBy || "",
      createTime: row?.createTime || null,
      updateBy: row?.updateBy || "",
      updateTime: row?.updateTime || null,
      deleted: row?.deleted || 0,
      creationDate: row?.creationDate || null,
      location: row?.location || "",
      bucketType: row?.bucketType || "",
      type: row?.type || ""
    };
    addDialog({
      title: t(
        mode === "add"
          ? "pages.sysTools.cos.dialogs.addTitle"
          : "pages.sysTools.cos.dialogs.editTitle"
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
            ? "pages.sysTools.cos.dialogs.confirmAdd"
            : "pages.sysTools.cos.dialogs.confirmEdit"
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
                ? "pages.sysTools.cos.messages.addSuccess"
                : "pages.sysTools.cos.messages.editSuccess",
              {
                name:
                  curData.bucketName || t("pages.sysTools.cos.messages.unknown")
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
                  message(t("pages.sysTools.cos.messages.addFailed"), {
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
                  message(t("pages.sysTools.cos.messages.editFailed"), {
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
          t("pages.sysTools.cos.messages.deleteSuccess", {
            name: row.bucketName || t("pages.sysTools.cos.messages.unknown")
          }),
          {
            type: "success"
          }
        );
        onSearch();
      })
      .catch(error => {
        message(t("pages.sysTools.cos.messages.deleteFailed"), {
          type: "error"
        });
        console.error("删除数据失败:", error);
      });
  }

  async function deleteAll() {
    if (!multipleSelection.value || multipleSelection.value.length === 0)
      return;
    ElMessageBox.confirm(
      t("pages.sysTools.cos.messages.batchDeleteConfirm", {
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
            message(t("pages.sysTools.cos.messages.batchDeleteSuccess"), {
              type: "success"
            });
            onSearch();
          })
          .catch(error => {
            message(t("pages.sysTools.cos.messages.batchDeleteFailed"), {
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
      message(t("pages.sysTools.cos.messages.exportFailed"), {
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
    exportClick
  };
}
