import "./reset.css";
import editForm from "../form/index.vue";
import { resolveStatusToggle } from "./status";
import { handleTree } from "@/utils/tree";
import { message } from "@/utils/message";
import { usePublicHooks } from "@/utils/theme";
import { addDialog } from "@/components/ReDialog";
import { isAllEmpty, cloneDeep } from "@pureadmin/utils";
import * as User from "@/api/system/user";
import * as Dept from "@/api/system/dept";
import { CRUD } from "@/api/utils";
import * as Role from "@/api/system/role";
import { ElMessageBox } from "element-plus";
import { h, ref, computed, reactive, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useBlobExport } from "@/hooks/useBlobExport";
import { http } from "@/utils/http";
import { useCrudTable } from "@/hooks/useCrudTable";
import { useUserActions } from "./useUserActions";
import { Logger } from "@/utils/http/modules/logger";

import type {
  TableInstance,
  TableRef,
  SwitchLoadMap,
  HigherDeptOption,
  UserRow,
  PwdFormData
} from "./hookTypes";
import { createUserColumns } from "./columns";

export function useUser(tableRef: TableRef) {
  const { t } = useI18n();
  //要编辑的user
  const userEdit = reactive({ user: {} as Partial<UserRow> });
  const cropperBlob = ref<Blob | undefined>();
  const formRef = ref<{
    getRef: () => { validate: (callback: (valid: boolean) => void) => void };
  }>();
  const switchLoadMap = ref<SwitchLoadMap>({});
  const { switchStyle } = usePublicHooks();
  const higherDeptOptions = ref<HigherDeptOption[] | undefined>();
  const treeData = ref<HigherDeptOption[]>([]);
  const treeLoading = ref(true);
  // 重置的新密码
  const pwdForm = reactive<PwdFormData>({
    newPwd: ""
  });
  // 当前密码强度（0-4）
  const curScore = ref<number | undefined>();
  const roleOptions = ref<Role.Role[]>([]);
  const jobOptions = ref<User.Job[]>([]);
  let batchDeleteIds: Array<number | string> = [];

  function getTableInstance(): TableInstance | undefined {
    const instance = tableRef.value;
    if (!instance) return undefined;
    return instance.tableRef ?? instance;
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
    deleteAll: deleteSelected
  } = useCrudTable<User.UserQueryCriteria, UserRow>({
    url: "users",
    immediate: false,
    createQuery: () => new User.UserQueryCriteria(),
    fetcher: async params => {
      const res = await User.get(params.params);
      res.data?.content?.forEach(userFor => {
        userFor["roleOptionsId"] = userFor.roles.map(x => x.id);
        userFor["jobOptionsId"] = userFor.jobs.map(x => x.id);
      });
      return res;
    },
    deleter: ids => {
      batchDeleteIds = ids;
      return User.del(ids as number[]);
    },
    buildParams: (query, page) => {
      const queryType = new User.UserQueryCriteria();
      if (!isAllEmpty(query.blurry)) {
        queryType.blurry = query.blurry;
      }
      if (!isAllEmpty(query.enabled)) {
        queryType.enabled = query.enabled;
      }
      if (!isAllEmpty(query.createTime)) {
        queryType.createTime = query.createTime;
      }
      if (query.deptIds && query.deptIds.length > 0) {
        queryType.deptIds = query.deptIds;
      }
      queryType.page = page.currentPage - 1;
      queryType.size = page.pageSize;
      return queryType;
    },
    deleteConfirm: false,
    batchConfirm: false,
    fetchFailedText: t("pages.system.user.messages.fetchUsersFailed"),
    deleteFailedText: t("pages.system.user.messages.deleteFailed"),
    batchDeleteFailedText: t("pages.system.user.messages.batchDeleteFailed"),
    deleteSuccessText: ({ row }) =>
      row
        ? t("pages.system.user.messages.deleteSuccess", { id: row.id })
        : t("pages.system.user.messages.batchDeleteSuccess", {
            ids: batchDeleteIds.join(",")
          }),
    onSelectionChange: rows => {
      getTableInstance()?.setAdaptive?.();
      userEdit.user = rows.length === 1 ? rows[0] : ({} as Partial<UserRow>);
    }
  });
  pagination.pageSizes = [10, 20, 50, 100];
  pagination.align = "left";
  const { handleUpload, handleReset, handleResetBatch } = useUserActions({
    t,
    onSearch,
    multipleSelection,
    cropperBlob,
    pwdForm,
    curScore
  });

  // 统一走 useBlobExport + downloadBlob，导出失败提示与全站错误处理一致
  const { exportClick } = useBlobExport(
    () =>
      http.get<Blob, null>("/api/users/download?format=excel", null, {
        responseType: "blob" as const
      }),
    { fileName: () => `users_${new Date().getTime()}.xlsx` }
  );

  const columns = createUserColumns({
    t,
    switchLoadMap,
    switchStyle,
    onChange
  });

  onMounted(async () => {
    treeLoading.value = true;
    try {
      // 获取部门树数据
      const { data: deptData } = await Dept.getDeptTree({ enabled: true });
      if (deptData) {
        higherDeptOptions.value = handleTree(deptData, "id", "pid");
        treeData.value = handleTree(deptData, "id", "pid");
      } else {
        message(t("pages.system.user.messages.deptTreeFetchFailed"), {
          type: "error"
        });
        higherDeptOptions.value = [];
        treeData.value = [];
      }

      // 获取角色数据
      try {
        const roleRes = await Role.get();
        if (roleRes && roleRes.data && Array.isArray(roleRes.data.content)) {
          roleOptions.value = roleRes.data.content;
        } else {
          message(t("pages.system.user.messages.roleFetchFailed"), {
            type: "error"
          });
          roleOptions.value = [];
        }
      } catch (error) {
        message(
          t("pages.system.user.messages.roleFetchFailedDetail", {
            error: error.message || t("common.messages.unknownError")
          }),
          {
            type: "error"
          }
        );
        Logger.error("获取角色数据失败:", error);
        roleOptions.value = [];
      }

      // 获取岗位数据
      try {
        const jobRes = await CRUD.get("job");
        if (jobRes && jobRes.data && Array.isArray(jobRes.data.content)) {
          jobOptions.value = jobRes.data.content;
        } else {
          message(t("pages.system.user.messages.jobFetchFailed"), {
            type: "error"
          });
          jobOptions.value = [];
        }
      } catch (error) {
        message(
          t("pages.system.user.messages.jobFetchFailedDetail", {
            error: error.message || t("common.messages.unknownError")
          }),
          {
            type: "error"
          }
        );
        Logger.error("获取岗位数据失败:", error);
        jobOptions.value = [];
      }
    } catch (error) {
      message(
        t("pages.system.user.messages.initFailedDetail", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
      Logger.error("初始化数据失败:", error);
      higherDeptOptions.value = [];
      treeData.value = [];
      roleOptions.value = [];
      jobOptions.value = [];
    } finally {
      treeLoading.value = false;
      onSearch();
    }
  });

  const buttonClass = computed(() => {
    return [
      "!h-[20px]",
      "reset-margin",
      "!text-gray-500",
      "dark:!text-white",
      "dark:hover:!text-primary"
    ];
  });

  async function onChange({ row, index }: { row: UserRow; index: number }) {
    // el-switch 使用 v-model，触发 onChange 时 row.enabled 已被改写为切换后的目标值，
    // 不能再取反，否则「激活/锁定」的提示文案与实际提交值都会相反
    const { newEnabled, previousEnabled, actionKey } = resolveStatusToggle(
      row.enabled
    );

    try {
      await ElMessageBox.confirm(
        t("pages.system.user.dialogs.statusConfirm", {
          action: t(actionKey),
          name: row.username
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
        await User.edit({ ...row, enabled: newEnabled });
        message(t("pages.system.user.messages.statusUpdateSuccess"), {
          type: "success"
        });
        onSearch();
      } catch (error) {
        // 提交失败时恢复开关，避免界面与后端状态不一致
        row.enabled = previousEnabled;
        message(t("pages.system.user.messages.editUserFailed"), {
          type: "error"
        });
        Logger.error("修改用户状态失败:", error);
      } finally {
        switchLoadMap.value[index] = Object.assign(
          {},
          switchLoadMap.value[index],
          {
            loading: false
          }
        );
      }
    } catch {
      // 取消操作：v-model 已直接改写 row.enabled，需恢复原状态
      row.enabled = previousEnabled;
    }
  }

  /** 取消选择 */
  function onSelectionCancel() {
    userEdit.user = {} as Partial<UserRow>;
    // 用于多选表格，清空用户的选择
    getTableInstance()?.getTableRef?.()?.clearSelection();
  }

  /** 批量删除 */
  async function deleteAll() {
    if (!multipleSelection.value.length) {
      message(t("pages.system.user.messages.selectUsersToDelete"), {
        type: "warning"
      });
      return;
    }
    await deleteSelected();
    if (!multipleSelection.value.length) {
      getTableInstance()?.getTableRef?.()?.clearSelection();
    }
  }

  function onTreeSelect({
    id,
    menuIds
  }: {
    id: number;
    menuIds: (string | number)[];
  }) {
    formQuery.deptId = id;
    formQuery.deptIds = menuIds.map(item => Number(item));
    onSearch();
  }

  function formatHigherDeptOptions(
    treeList: HigherDeptOption[] | undefined
  ): HigherDeptOption[] | undefined {
    // 根据返回数据的status字段值判断追加是否禁用disabled字段，返回处理后的树结构，用于上级部门级联选择器的展示（实际开发中也是如此，不可能前端需要的每个字段后端都会返回，这时需要前端自行根据后端返回的某些字段做逻辑处理）
    if (!treeList || !treeList.length) return;
    const newTreeList: HigherDeptOption[] = [];
    for (let i = 0; i < treeList.length; i++) {
      treeList[i].disabled = treeList[i].status === 0 ? true : false;
      formatHigherDeptOptions(treeList[i].children);
      newTreeList.push(treeList[i]);
    }
    return newTreeList;
  }

  function openDialog(mode: "add" | "edit" = "add", row?: Partial<UserRow>) {
    const isEdit = mode === "edit";
    addDialog({
      title: isEdit
        ? t("pages.system.user.actions.editUser")
        : t("pages.system.user.actions.addUser"),
      props: {
        formInline: {
          title: mode,
          higherDeptOptions: formatHigherDeptOptions(higherDeptOptions.value),
          id: row?.id,
          parentId: row?.dept?.id ?? 0,
          nickName: row?.nickName ?? "",
          username: row?.username ?? "",
          password: row?.password ?? "",
          phone: row?.phone ?? "",
          email: row?.email ?? "",
          gender: row?.gender ?? "男",
          enabled: row?.enabled ?? 1,
          remark: row?.remark ?? "",
          jobOptionsId: row?.jobOptionsId ?? [],
          roleOptionsId: row?.roleOptionsId ?? [],
          roleOptions: roleOptions?.value ?? [],
          jobOptions: jobOptions?.value ?? []
        }
      },
      width: "46%",
      draggable: true,
      fullscreenIcon: true,
      closeOnClickModal: false,
      contentRenderer: ({ options }) =>
        h(editForm, { ref: formRef, formInline: options.props.formInline }),
      beforeSure: (done: () => void, { options }: { options: any }) => {
        const FormRef = formRef.value.getRef();
        const curData = options.props.formInline as any;
        function chores() {
          message(
            isEdit
              ? t("pages.system.user.messages.editSuccess", {
                  name: curData.nickName
                })
              : t("pages.system.user.messages.addSuccess", {
                  name: curData.nickName
                }),
            {
              type: "success"
            }
          );
          done(); // 关闭弹框
          onSearch(); // 刷新表格数据
        }
        FormRef.validate((valid: boolean) => {
          if (valid) {
            const userClone = cloneDeep(curData);
            userClone["dept"] = { id: userClone.parentId };
            userClone["roles"] = userClone.roleOptionsId.map(x => ({
              id: x
            }));
            userClone["jobs"] = userClone.jobOptionsId.map(x => ({
              id: x
            }));
            delete userClone.title;
            delete userClone.higherDeptOptions;
            delete userClone.parentId;
            delete userClone.roleOptions;
            delete userClone.jobOptions;
            delete userClone.roleOptionsId;
            delete userClone.jobOptionsId;
            // 表单规则校验通过
            if (!isEdit) {
              User.add(userClone)
                .then(() => {
                  chores();
                })
                .catch(error => {
                  message(t("pages.system.user.messages.addUserFailed"), {
                    type: "error"
                  });
                  Logger.error("新增用户失败:", error);
                });
            } else {
              // 返回当前选中的行
              const editData =
                row == null || row.id == null
                  ? getTableInstance()?.getTableRef?.()?.getSelectionRows()
                  : userClone;
              User.edit(editData)
                .then(() => {
                  chores();
                })
                .catch(error => {
                  message(t("pages.system.user.messages.editUserFailed"), {
                    type: "error"
                  });
                  Logger.error("编辑用户失败:", error);
                });
            }
          }
        });
      }
    });
  }

  return {
    formQuery,
    loading,
    columns,
    dataList,
    multipleSelection,
    treeData,
    treeLoading,
    pagination,
    buttonClass,
    userEdit,
    onSearch,
    resetForm,
    deleteAll,
    openDialog,
    onTreeSelect,
    handleDelete,
    handleUpload,
    handleReset,
    handleSizeChange,
    onSelectionCancel,
    handleCurrentChange,
    handleSelectionChange,
    handleResetBatch,
    exportClick
  };
}
