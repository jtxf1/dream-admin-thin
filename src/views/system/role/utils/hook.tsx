import { message } from "@/utils/message";
import * as Role from "@/api/system/role";
import * as Dept from "@/api/system/dept";
import type { FormItemProps } from "../utils/types";
import { computed, ref, onMounted, toRaw } from "vue";
import { useI18n } from "vue-i18n";
import { handleTree } from "@/utils/tree";
import * as Menu from "@/api/system/menu";
import { cloneDeep } from "@pureadmin/utils";
import { formatDateTime } from "@/utils/date";
import type { ApiAbstract, Page } from "@/utils/http/ApiAbstract";
import { useCrudTable } from "@/hooks/useCrudTable";
import { Logger } from "@/utils/http/modules/logger";

export function useRole() {
  const { t } = useI18n();
  const deptList = ref([]);
  const formRef = ref();
  const treeData = ref([]);
  const treeLoading = ref(true);
  const currentRow = ref([]);
  const parentId = ref<number>();
  const nenus = ref<ApiAbstract<Menu.Menu>>();

  const {
    formQuery,
    loading,
    dataList,
    pagination,
    multipleSelection,
    onSearch,
    resetForm,
    handleDelete,
    handleSizeChange,
    handleCurrentChange,
    handleSelectionChange,
    deleteAll,
    exportClick
  } = useCrudTable<Role.RoleQueryCriteria, Role.IRole>({
    url: "roles",
    createQuery: () => ({
      page: 0,
      size: 10,
      blurry: "",
      createTime: []
    }),
    fetcher: async ({ params }) => {
      const res = await Role.get(params);
      const page = res?.data as Page<Role.IRole> | undefined;
      // 数据格式验证
      if (!page || !Array.isArray(page.content)) {
        message(t("pages.system.role.messages.invalidResponse"), {
          type: "error"
        });
        Logger.error("返回数据格式错误:", page);
        return {
          ...res,
          data: { content: [], totalElements: 0 }
        };
      }
      // 空数据处理
      if (page.content.length === 0) {
        message(t("pages.system.role.messages.noData"), { type: "info" });
      }
      return res;
    },
    deleter: ids => Role.del(ids as number[]),
    buildParams: query =>
      Object.entries(toRaw(query))
        .filter(
          ([_, value]) =>
            value !== null &&
            value !== undefined &&
            value !== "" &&
            !(Array.isArray(value) && value.length === 0)
        )
        .reduce(
          (acc, [key, value]) => ({ ...acc, [key]: value }),
          {} as Role.RoleQueryCriteria
        ),
    fetchFailedText: t("pages.system.role.messages.fetchFailed", {
      error: t("common.messages.unknownError")
    }),
    deleteSuccessText: ({ row }) =>
      t("pages.system.role.messages.deleteSuccess", { name: row?.name }),
    deleteFailedText: t("pages.system.role.messages.deleteFailed"),
    immediate: false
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
      formatter: ({ createTime }) => formatDateTime(createTime)
    },
    {
      label: t("common.operation"),
      fixed: "right",
      width: 240,
      slot: "operation"
    }
  ]);

  function handleCurrentChange1(value: any) {
    parentId.value = value?.id;
    const { data } = nenus.value;
    treeData.value = cloneDeep(handleTree(data, "id", "parentId"));
    currentRow.value = value?.menus?.map(item => item.id) ?? [-1];
  }

  function isFiniteNumber(value: any): value is number {
    return typeof value === "number" && isFinite(value);
  }
  const dialogVisible = ref(false);
  const dialogLoading = ref(false);
  const dialogTitle = ref("");
  const dialogFormInline = ref<FormItemProps>({} as FormItemProps);
  let dialogMode: "add" | "edit" = "add";

  function openDialog(mode: "add" | "edit" = "add", row?: FormItemProps) {
    dialogMode = mode;
    dialogTitle.value =
      mode === "add"
        ? t("pages.system.role.actions.addRole")
        : t("pages.system.role.actions.editRole");
    dialogFormInline.value = {
      id: row?.id ?? 0,
      name: row?.name ?? "",
      description: row?.description ?? "",
      level: row?.level ?? 0,
      dataScope: row?.dataScope ?? "全部",
      deptIds: row?.depts?.map(person => person.id) ?? [],
      depts: cloneDeep(deptList.value)
    } as FormItemProps;
    dialogVisible.value = true;
  }

  async function handleSave() {
    const FormRef = formRef.value?.getRef();
    const curData =
      (formRef.value?.newFormInline as FormItemProps) ?? dialogFormInline.value;
    try {
      const valid = await FormRef?.validate().catch(() => false);
      if (!valid) return;
      dialogLoading.value = true;
      if (dialogMode === "add") {
        const obj = {
          ...curData,
          depts: curData.deptIds.map(person => ({
            id: Object.values(person)[Object.values(person).length - 1]
          }))
        };
        delete (obj as Partial<FormItemProps>).id;
        await Role.add(obj);
      } else if (dialogMode === "edit") {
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
        await Role.edit(roleOne);
      }
      message(
        t(
          dialogMode === "add"
            ? "pages.system.role.messages.addSuccess"
            : "pages.system.role.messages.editSuccess",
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
        t(
          dialogMode === "add"
            ? "pages.system.role.messages.addFailed"
            : "pages.system.role.messages.editFailed"
        ),
        {
          type: "error"
        }
      );
      Logger.error(
        dialogMode === "add" ? "新增角色失败:" : "编辑角色失败:",
        error
      );
    } finally {
      dialogLoading.value = false;
    }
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
          Logger.error("角色菜单配置失败:", error);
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
        Logger.error("获取部门列表失败:", deptRes);
        deptList.value = [];
      }
    } catch (error) {
      message(t("pages.system.role.messages.initFailed"), {
        type: "error"
      });
      Logger.error("初始化数据失败:", error);
      deptList.value = [];
    } finally {
      treeLoading.value = false;
      onSearch();
    }
  });

  return {
    formQuery,
    loading,
    columns,
    dataList,
    multipleSelection,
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
    handleCurrentChange1,
    handleSelectionChange,
    deleteAll,
    exportClick,
    formRef,
    dialogVisible,
    dialogLoading,
    dialogTitle,
    dialogFormInline,
    handleSave
  };
}
