import { message } from "@/utils/message";
import * as Dept from "@/api/system/dept";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps } from "../utils/types";
import { cloneDeep, isAllEmpty } from "@pureadmin/utils";
import { usePublicHooks } from "@/utils/theme";
import { ElMessageBox, type CascaderProps } from "element-plus";
import { formatDateTime } from "@/utils/date";
import { createIndexMethod } from "@/utils/tableColumns";
import { useCrudTable } from "@/hooks/useCrudTable";

export function useDept() {
  const { t } = useI18n();

  const formRef = ref();
  const deptCascader = ref([]);
  const switchLoadMap = ref({});
  const { switchStyle } = usePublicHooks();

  function extractFields(arr) {
    const result = [];

    arr.forEach(item => {
      const obj = {
        value: item.id,
        label: item.name,
        subCount: item.subCount,
        leaf: item.subCount === 0,
        children: extractFields(item.children)
      };
      result.push(obj);
    });

    return result;
  }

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
  } = useCrudTable<Dept.DeptQueryCriteria, Dept.IDept>({
    url: "dept",
    createQuery: () => new Dept.DeptQueryCriteria(),
    buildParams: formQuery => {
      const queryType = new Dept.DeptQueryCriteria();

      if (!isAllEmpty(formQuery.name)) {
        queryType.name = formQuery.name;
      }
      if (!isAllEmpty(formQuery.enabled)) {
        queryType.enabled = formQuery.enabled;
      }
      if (!isAllEmpty(formQuery.createTime)) {
        queryType.createTime = formQuery.createTime;
      }
      return queryType;
    },
    fetcher: async ({ params }) => {
      const res = await Dept.getDepts(params);
      const depts = res.data;
      deptCascader.value = extractFields(depts);
      return {
        ...res,
        data: {
          content: depts,
          totalElements: depts.length
        }
      };
    },
    deleter: ids => Dept.del(ids as number[]),
    deleteConfirm: false,
    batchConfirm: {
      content: count =>
        t("pages.system.dept.messages.deleteSelectedConfirm", { count }),
      title: t("common.systemTip"),
      confirmButtonText: t("common.ok"),
      cancelButtonText: t("common.cancel")
    },
    deleteSuccessText: ({ row }) =>
      row
        ? t("pages.system.dept.messages.deleteSuccess", { name: row.name })
        : t("pages.system.dept.messages.deleteSelectedSuccess"),
    fetchFailedText: t("pages.system.dept.messages.fetchFailed", {
      error: t("common.messages.unknownError")
    }),
    deleteFailedText: t("pages.system.dept.messages.deleteFailed", {
      error: t("common.messages.unknownError")
    }),
    batchDeleteFailedText: t("pages.system.dept.messages.deleteFailed", {
      error: t("common.messages.unknownError")
    }),
    exportFailedText: t("common.messages.exportFailed")
  });

  /** 表格索引 */
  const indexMethod = createIndexMethod();

  const columns = computed<TableColumnList>(() => [
    {
      type: "selection"
    },
    {
      type: "index",
      index: indexMethod
    },
    {
      label: t("pages.system.dept.fields.name"),
      prop: "name",
      width: 180,
      align: "left"
    },
    {
      label: t("common.sort"),
      prop: "deptSort",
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
          loading={switchLoadMap.value[scope.row.index]?.loading}
          style={switchStyle.value}
          inline-prompt
          active-value={true}
          inactive-value={false}
          active-text={t("common.enable")}
          inactive-text={t("common.disable")}
          onChange={() => onChange(scope as any)}
        />
      )
    },
    {
      label: t("common.createTime"),
      minWidth: 200,
      prop: "createTime",
      formatter: ({ createTime }) => formatDateTime(createTime)
    },
    {
      label: t("common.operation"),
      fixed: "right",
      width: 160,
      slot: "operation"
    }
  ]);

  function copyFields(arr: any[], id?: number) {
    const result: any[] = cloneDeep(arr);
    result.forEach(item => {
      if (item.value === id) {
        item.disabled = true;
      }
      if (item.children !== null && item.children.length > 0) {
        item.children = copyFields(item.children, id);
      }
    });
    return result;
  }

  const higherDeptOptions2: CascaderProps = {
    lazy: true,
    checkStrictly: true,
    lazyLoad(node, resolve) {
      let queryDept = null;
      if (node.data) {
        const pidValue = node.data.value;
        // 确保pid是字符串或数字类型
        const pid =
          typeof pidValue === "object" ? Object.values(pidValue)[0] : pidValue;
        queryDept = { pid };
      }

      Dept.getDepts(queryDept)
        .then(contentData => {
          const nodes = contentData.data.map(item => ({
            value: item.id,
            label: item.name,
            subCount: item.subCount,
            leaf: item.subCount === 0
          }));
          // 调用' resolve '回调以返回子节点数据并指示加载完成。
          resolve(nodes);
        })
        .catch(error => {
          message(
            t("pages.system.dept.messages.loadFailed", {
              error: error.message || t("common.messages.unknownError")
            }),
            {
              type: "error"
            }
          );
          resolve([]);
        });
    }
  };
  const dialogVisible = ref(false);
  const dialogLoading = ref(false);
  const dialogTitle = ref("");
  const dialogFormInline = ref<FormItemProps>({} as FormItemProps);
  let dialogMode: "add" | "edit" = "add";

  function openDialog(mode: "add" | "edit" = "add", row?: FormItemProps) {
    dialogMode = mode;
    dialogTitle.value =
      mode === "add"
        ? t("pages.system.dept.actions.addDept")
        : t("pages.system.dept.actions.editDept");
    dialogFormInline.value = {
      higherDeptOptions2: higherDeptOptions2,
      deptCascader: copyFields(deptCascader.value, row?.id),
      parentId: row?.parentId ?? 0,
      id: row?.id ?? 0,
      pid: row?.pid ?? 0,
      name: row?.name ?? "",
      deptSort: row?.deptSort ?? 0,
      principal: row?.principal ?? "",
      phone: row?.phone ?? "",
      email: row?.email ?? "",
      sort: row?.sort ?? 0,
      enabled: row?.enabled ?? false,
      remark: row?.remark ?? ""
    } as FormItemProps;
    dialogVisible.value = true;
  }

  async function handleSave() {
    const FormRef = formRef.value?.getRef();
    const curData = dialogFormInline.value;
    try {
      const valid = await FormRef?.validate().catch(() => false);
      if (!valid) return;
      dialogLoading.value = true;
      if (dialogMode === "add") {
        await Dept.add({
          name: curData.name,
          pid: curData.pid === 0 ? null : curData.pid[curData.pid.length - 1],
          deptSort: curData.deptSort,
          enabled: curData.enabled
        });
      } else if (dialogMode === "edit") {
        await Dept.edit({
          id: curData.id,
          name: curData.name,
          pid: curData.pid === 0 ? null : curData.pid[curData.pid.length - 1],
          deptSort: curData.deptSort,
          enabled: curData.enabled
        });
      }
      message(
        t(
          dialogMode === "add"
            ? "pages.system.dept.messages.addSuccess"
            : "pages.system.dept.messages.editSuccess",
          { name: curData.name }
        ),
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

  async function onChange({ row, index }) {
    try {
      await ElMessageBox.confirm(
        t("pages.system.dept.messages.toggleStatusConfirm", {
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

      switchLoadMap.value[index] = Object.assign(
        {},
        switchLoadMap.value[index],
        {
          loading: true
        }
      );

      try {
        await Dept.edit({
          id: row.id,
          name: row.name,
          pid: row.pid === 0 ? null : row.pid,
          deptSort: row.deptSort,
          enabled: row.enabled
        });
        message(t("pages.system.dept.messages.statusUpdateSuccess"), {
          type: "success"
        });
      } catch (error) {
        message(
          t("pages.system.dept.messages.statusUpdateFailed", {
            error: error.message || t("common.messages.unknownError")
          }),
          {
            type: "error"
          }
        );
        // 恢复原状态
        row.enabled = !row.enabled;
      } finally {
        switchLoadMap.value[index] = Object.assign(
          {},
          switchLoadMap.value[index],
          {
            loading: false
          }
        );
      }
    } catch (error) {
      // 用户取消操作
      if (error !== "cancel") {
        message(
          t("common.messages.operationFailed", {
            error: error.message || t("common.messages.unknownError")
          }),
          { type: "error" }
        );
      }
      // 恢复原状态
      row.enabled = !row.enabled;
    }
  }

  return {
    formQuery,
    loading,
    columns,
    dataList,
    deptCascader,
    multipleSelection,
    pagination,
    /** 搜索 */
    onSearch,
    /** 重置 */
    resetForm,
    /** 新增、编辑部门 */
    openDialog,
    /** 删除部门 */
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
