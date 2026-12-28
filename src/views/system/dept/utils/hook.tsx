import dayjs from "dayjs";
import editForm from "../form.vue";
import { message } from "@/utils/message";
import * as Dept from "@/api/system/dept";
import { addDialog } from "@/components/ReDialog";
import { computed, reactive, ref, onMounted, h } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps } from "../utils/types";
import { cloneDeep, isAllEmpty, deviceDetection } from "@pureadmin/utils";
import { usePublicHooks } from "@/utils/theme";
import { ElMessageBox, type CascaderProps } from "element-plus";

export function useDept() {
  const { t } = useI18n();
  const form = reactive({
    name: "",
    enabled: null,
    createTime: ""
  });

  const formRef = ref();
  const dataList = ref([]);
  const deptCascader = ref([]);
  const loading = ref(true);
  const multipleSelection = ref([]);
  const switchLoadMap = ref({});
  const { switchStyle } = usePublicHooks();

  /** 表格索引 */
  const indexMethod = (index: number) => {
    return index + 1;
  };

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
      formatter: ({ createTime }) =>
        dayjs(createTime).format("YYYY-MM-DD HH:mm:ss")
    },
    {
      label: t("common.operation"),
      fixed: "right",
      width: 160,
      slot: "operation"
    }
  ]);

  function resetForm(formEl) {
    if (!formEl) return;
    formEl.resetFields();
    onSearch();
  }

  async function onSearch() {
    dataList.value = [];
    loading.value = true;
    try {
      const queryType = new Dept.DeptQueryCriteria();

      if (!isAllEmpty(form.name)) {
        queryType.name = form.name;
      }
      if (!isAllEmpty(form.enabled)) {
        queryType.enabled = form.enabled;
      }
      if (!isAllEmpty(form.createTime)) {
        queryType.createTime = form.createTime;
      }
      const depts = (await Dept.getDepts(queryType)).data;
      dataList.value = depts;
      deptCascader.value = extractFields(depts);
    } catch (error) {
      message(
        t("pages.system.dept.messages.fetchFailed", {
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
  function openDialog(mode: "add" | "edit" = "add", row?: FormItemProps) {
    addDialog({
      title:
        mode === "add"
          ? t("pages.system.dept.actions.addDept")
          : t("pages.system.dept.actions.editDept"),
      props: {
        formInline: {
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
        }
      },
      width: "40%",
      draggable: true,
      fullscreen: deviceDetection(),
      fullscreenIcon: true,
      closeOnClickModal: false,
      contentRenderer: ({ options }) =>
        h(editForm, { ref: formRef, formInline: options.props.formInline }),
      beforeSure: async (done, { options }) => {
        const FormRef = formRef.value.getRef();
        const curData = options.props.formInline as FormItemProps;
        try {
          const valid = await new Promise(resolve => {
            FormRef.validate(valid => resolve(valid));
          });
          if (valid) {
            // 表单规则校验通过
            if (mode === "add") {
              await Dept.add({
                name: curData.name,
                pid:
                  curData.pid === 0
                    ? null
                    : curData.pid[curData.pid.length - 1],
                deptSort: curData.deptSort,
                enabled: curData.enabled
              });
            } else if (mode === "edit") {
              await Dept.edit({
                id: curData.id,
                name: curData.name,
                pid:
                  curData.pid === 0
                    ? null
                    : curData.pid[curData.pid.length - 1],
                deptSort: curData.deptSort,
                enabled: curData.enabled
              });
            }
            message(
              t(
                mode === "add"
                  ? "pages.system.dept.messages.addSuccess"
                  : "pages.system.dept.messages.editSuccess",
                { name: curData.name }
              ),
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

  async function handleDelete(row) {
    try {
      await Dept.del([row.id]);
      message(
        t("pages.system.dept.messages.deleteSuccess", { name: row.name }),
        { type: "success" }
      );
      onSearch();
    } catch (error) {
      message(
        t("pages.system.dept.messages.deleteFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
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
  onMounted(() => {
    onSearch();
  });

  return {
    form,
    loading,
    columns,
    dataList,
    deptCascader,
    multipleSelection,
    /** 搜索 */
    onSearch,
    /** 重置 */
    resetForm,
    /** 新增、编辑部门 */
    openDialog,
    /** 删除部门 */
    handleDelete
  };
}
