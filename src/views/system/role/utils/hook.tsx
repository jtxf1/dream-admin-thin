import dayjs from "dayjs";
import editForm from "../form.vue";
import { message } from "@/utils/message";
import * as Role from "@/api/system/role";
import * as Dept from "@/api/system/dept";
import { addDialog } from "@/components/ReDialog";
import type { FormItemProps } from "../utils/types";
import type { PaginationProps } from "@pureadmin/table";
import { computed, reactive, ref, onMounted, h, toRaw } from "vue";
import { useI18n } from "vue-i18n";
import { handleTree } from "@/utils/tree";
import * as Menu from "@/api/system/menu";
import { cloneDeep } from "@pureadmin/utils";
import type { ApiAbstract } from "@/utils/http/ApiAbstract";

export function useRole() {
  const { t } = useI18n();
  const deptList = ref([]);
  const form = reactive({
    blurry: "",
    createTime: "",
    size: 10,
    page: 0
  });
  const formRef = ref();
  const dataList = ref([]);
  const loading = ref(true);
  const treeData = ref([]);
  const treeLoading = ref(true);
  const currentRow = ref([]);
  const parentId = ref<number>();
  const nenus = ref<ApiAbstract<Menu.Menu>>();
  const pagination = reactive<PaginationProps>({
    total: 0,
    pageSize: 10,
    currentPage: 1,
    pageSizes: [10, 20, 50, 100],
    background: true
  });
  const columns = computed<TableColumnList>(() => [
    {
      label: t("pages.system.role.fields.name"),
      prop: "name",
      minWidth: 120
    },
    {
      label: t("pages.system.role.fields.dataPermission"),
      prop: "dataScope",
      minWidth: 150
    },
    {
      label: t("pages.system.role.fields.level"),
      prop: "level",
      minWidth: 150
    },
    {
      label: t("common.description"),
      prop: "description",
      minWidth: 150
    },
    {
      label: t("common.createTime"),
      minWidth: 180,
      prop: "createTime",
      formatter: ({ createTime }) =>
        dayjs(createTime).format("YYYY-MM-DD HH:mm:ss")
    },
    {
      label: t("common.operation"),
      fixed: "right",
      width: 240,
      slot: "operation"
    }
  ]);

  function handleDelete(row) {
    Role.del([row.id])
      .then(() => {
        message(
          t("pages.system.role.messages.deleteSuccess", { name: row.name }),
          { type: "success" }
        );
        onSearch();
      })
      .catch(error => {
        message(t("pages.system.role.messages.deleteFailed"), {
          type: "error"
        });
        console.error("删除角色失败:", error);
      });
  }

  function handleSizeChange(val: number) {
    form.size = val;
    onSearch();
  }

  function handleCurrentChange(val: number) {
    form.page = val - 1;
    onSearch();
  }
  function handleCurrentChange1(value: any) {
    parentId.value = value?.id;
    const { data } = nenus.value;
    treeData.value = cloneDeep(handleTree(data, "id", "parentId"));
    currentRow.value = value?.menus?.map(item => item.id) ?? [-1];
  }

  async function onSearch() {
    loading.value = true;
    try {
      const params = Object.entries(toRaw(form))
        .filter(([_, value]) => value !== null && value !== "")
        .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});

      // 数据格式验证
      if (!params) {
        message(t("pages.system.role.messages.invalidParams"), {
          type: "error"
        });
        return;
      }

      const { data } = await Role.get(params);

      // 数据格式验证
      if (!data || !Array.isArray(data.content)) {
        message(t("pages.system.role.messages.invalidResponse"), {
          type: "error"
        });
        console.error("返回数据格式错误:", data);
        return;
      }

      // 空数据处理
      if (data.content.length === 0) {
        message(t("pages.system.role.messages.noData"), { type: "info" });
      }

      dataList.value = data.content;
      pagination.total = data.totalElements;
    } catch (error) {
      message(
        t("pages.system.role.messages.fetchFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
      console.error("获取角色数据失败:", error);
      // 错误恢复：使用缓存数据或默认数据
      if (dataList.value.length === 0) {
        dataList.value = [];
        pagination.total = 0;
      }
    } finally {
      loading.value = false;
    }
  }

  const resetForm = formEl => {
    if (!formEl) return;
    formEl.resetFields();
    onSearch();
  };

  function isFiniteNumber(value: any): value is number {
    return typeof value === "number" && isFinite(value);
  }
  function openDialog(mode: "add" | "edit" = "add", row?: FormItemProps) {
    addDialog({
      title:
        mode === "add"
          ? t("pages.system.role.actions.addRole")
          : t("pages.system.role.actions.editRole"),
      props: {
        formInline: {
          id: row?.id ?? 0,
          name: row?.name ?? "",
          description: row?.description ?? "",
          level: row?.level ?? 0,
          dataScope: row?.dataScope ?? "全部",
          dataIds: row?.deptIds ?? [],
          deptIds: row?.depts.map(person => person.id) ?? [],
          depts: cloneDeep(deptList.value)
        }
      },
      width: "40%",
      draggable: true,
      fullscreenIcon: true,
      closeOnClickModal: false,
      contentRenderer: ({ options }) =>
        h(editForm, { ref: formRef, formInline: options.props.formInline }),
      beforeSure: done => {
        const FormRef = formRef.value.getRef();
        // 获取表单组件中的实际数据
        const formComponent = formRef.value;
        const curData = formComponent.newFormInline;
        function chores() {
          message(
            t(
              mode === "add"
                ? "pages.system.role.messages.addSuccess"
                : "pages.system.role.messages.editSuccess",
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
              const obj = {
                ...curData,
                depts: curData.deptIds.map(person => ({
                  id: Object.values(person)[Object.values(person).length - 1]
                }))
              };
              delete obj.id;
              Role.add(obj)
                .then(() => {
                  chores();
                })
                .catch(error => {
                  message(t("pages.system.role.messages.addFailed"), {
                    type: "error"
                  });
                  console.error("新增角色失败:", error);
                });
            } else if (mode === "edit") {
              const roleOne = {
                ...curData,
                depts: curData.deptIds.map(person => {
                  let idValue: string | number;
                  if (isFiniteNumber(person)) {
                    idValue = person;
                  } else {
                    const values = Object.values(person);
                    idValue = values[values.length - 1] as string | number;
                  }
                  return { id: idValue };
                })
              };
              Role.edit(roleOne)
                .then(() => {
                  chores();
                })
                .catch(error => {
                  message(t("pages.system.role.messages.editFailed"), {
                    type: "error"
                  });
                  console.error("编辑角色失败:", error);
                });
            }
          }
        });
      }
    });
  }
  function onTreeSelect({ id, menuIds }) {
    if (id !== null && id !== undefined && id === parentId.value) {
      Role.menus({
        id: id,
        menus: menuIds.map(person => ({
          id: person
        }))
      })
        .then(() => {
          message(t("pages.system.role.messages.menuConfigSuccess"), {
            type: "success"
          });
          onSearch();
        })
        .catch(error => {
          message(t("pages.system.role.messages.menuConfigFailed"), {
            type: "error"
          });
          console.error("角色菜单配置失败:", error);
        });
    }
  }
  onMounted(async () => {
    treeLoading.value = true;
    try {
      // 归属部门
      nenus.value = await Menu.menuTree([]);
      const { data } = nenus.value;
      treeData.value = cloneDeep(handleTree(data, "id", "parentId"));

      // 获取部门列表
      const deptRes = await Dept.getDeptTree({ enabled: true });
      if (deptRes && deptRes.data) {
        const deptData = Array.isArray(deptRes.data)
          ? deptRes.data
          : deptRes.data.content || [];
        deptList.value = cloneDeep(handleTree(deptData, "id", "parentId"));
      } else {
        message(t("pages.system.role.messages.deptListFetchFailed"), {
          type: "error"
        });
        console.error("获取部门列表失败:", deptRes);
        deptList.value = [];
      }
    } catch (error) {
      message(t("pages.system.role.messages.initFailed"), {
        type: "error"
      });
      console.error("初始化数据失败:", error);
      deptList.value = [];
    } finally {
      treeLoading.value = false;
      onSearch();
    }
  });

  return {
    form,
    loading,
    columns,
    dataList,
    deptList,
    pagination,
    treeData,
    treeLoading,
    currentRow,
    parentId,
    // buttonClass,
    onTreeSelect,
    onSearch,
    resetForm,
    openDialog,
    handleDelete,
    // handleDatabase,
    handleSizeChange,
    handleCurrentChange,
    handleCurrentChange1
  };
}
