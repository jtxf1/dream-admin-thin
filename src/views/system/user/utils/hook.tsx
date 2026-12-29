import "./reset.css";
import editForm from "../form/index.vue";
import { ZxcvbnFactory } from "@zxcvbn-ts/core";
const zxcvbn = new ZxcvbnFactory();
import { handleTree } from "@/utils/tree";
import { message } from "@/utils/message";
import { usePublicHooks } from "@/utils/theme";
import { addDialog } from "@/components/ReDialog";
import type { PaginationProps } from "@pureadmin/table";
import {
  hideTextAtIndex,
  getKeyList,
  isAllEmpty,
  cloneDeep
} from "@pureadmin/utils";
import * as User from "@/api/system/user";
import * as Dept from "@/api/system/dept";
import { CRUD, baseUrlHello } from "@/api/utils";
import * as Role from "@/api/system/role";
import { ElMessageBox } from "element-plus";
import { h, ref, watch, computed, reactive, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import ReCropperPreview from "@/components/ReCropperPreview";
import * as Img from "@/api/tools/img";
import { ExportUtil } from "@/utils/exportUtil";
import { formatDateTime } from "@/utils/date";
import { ReStatusTag } from "@/components/ReStatusTag";
import { http } from "@/utils/http";

// 类型定义
interface TableRef {
  value: {
    setAdaptive: () => void;
    getTableRef: () => any;
  };
}

interface SwitchLoadMap {
  [key: number]: {
    loading: boolean;
  };
}

interface HigherDeptOption {
  id: number;
  label: string;
  children?: HigherDeptOption[];
  disabled?: boolean;
  status?: number;
}

interface UserRow extends User.User {
  roleOptionsId?: number[];
  jobOptionsId?: number[];
  remark?: string;
}

interface FormData {
  deptId: string;
  deptIds: number[];
  username: string;
  createTime: string;
  phone: string;
  status: string;
  blurry: string;
  enabled: string;
}

interface PwdFormData {
  newPwd: string;
}

interface CropperResult {
  blob: Blob;
}

interface UploadResult {
  data?: {
    links?: {
      url: string;
    };
    key: string;
  };
}

export function useUser(tableRef: TableRef) {
  const { t } = useI18n();
  const form = reactive<FormData>({
    // 左侧部门树的id
    deptId: "",
    deptIds: [],
    username: "",
    createTime: "",
    phone: "",
    status: "",
    blurry: "",
    enabled: ""
  });
  //要编辑的user
  const userEdit = reactive({ user: {} as Partial<UserRow> });
  const cropperBlob = ref<Blob | undefined>();
  const formRef = ref<{
    getRef: () => { validate: (callback: (valid: boolean) => void) => void };
  }>();
  const dataList = ref<UserRow[]>([]);
  const loading = ref(true);
  const switchLoadMap = ref<SwitchLoadMap>({});
  const { switchStyle } = usePublicHooks();
  const higherDeptOptions = ref<HigherDeptOption[] | undefined>();
  const treeData = ref<HigherDeptOption[]>([]);
  const treeLoading = ref(true);
  const selectedNum = ref(0);
  /** 分页配置 */
  const pagination = reactive<PaginationProps>({
    total: 0,
    pageSize: 10,
    pageSizes: [10, 20, 50, 100],
    currentPage: 1,
    align: "left",
    background: true
  });
  const columns = computed<TableColumnList>(() => [
    {
      label: t("pages.system.user.fields.selection"), // 如果需要表格多选，此处label必须设置
      type: "selection",
      fixed: "left",
      reserveSelection: true // 数据刷新后保留选项
    },
    {
      label: t("pages.system.user.fields.userId"),
      prop: "id",
      width: 90
    },
    {
      label: t("pages.system.user.fields.avatar"),
      prop: "avatarPath",
      cellRenderer: ({ row }) => (
        <el-image
          fit="cover"
          preview-teleported={true}
          src={baseUrlHello(row.avatarPath)}
          preview-src-list={Array.of(baseUrlHello(row.avatarPath))}
          class="w-[24px] h-[24px] rounded-full align-middle"
        >
          {{
            error: () => (
              <el-image src={new URL("/logo.svg", import.meta.url).href} />
            )
          }}
        </el-image>
      ),
      width: 90
    },
    {
      label: t("pages.system.user.fields.username"),
      prop: "username",
      minWidth: 130
    },
    {
      label: t("pages.system.user.fields.nickName"),
      prop: "nickName",
      minWidth: 130
    },
    {
      label: t("pages.system.user.fields.gender"),
      prop: "gender",
      minWidth: 90,
      cellRenderer: ({ row }) => {
        const genderText =
          row.gender === "男"
            ? t("common.male")
            : row.gender === "女"
              ? t("common.female")
              : row.gender;
        return (
          <ReStatusTag
            value={row.gender}
            fallbackLabel={genderText}
            type={row.gender === "女" ? "danger" : "success"}
            options={[
              { value: "男", label: t("common.male"), type: "success" },
              { value: "女", label: t("common.female"), type: "danger" }
            ]}
          />
        );
      }
    },
    {
      label: t("pages.system.user.fields.dept"),
      prop: "dept.name",
      minWidth: 90
    },
    {
      label: t("pages.system.user.fields.phone"),
      prop: "phone",
      minWidth: 90,
      formatter: ({ phone }) => hideTextAtIndex(phone, { start: 3, end: 6 })
    },
    {
      label: t("pages.system.user.fields.email"),
      prop: "email",
      minWidth: 90
    },
    {
      label: t("common.status"),
      prop: "enabled",
      minWidth: 90,
      cellRenderer: scope => (
        <el-switch
          size={scope.props.size === "small" ? "small" : "default"}
          loading={switchLoadMap.value[scope.index]?.loading}
          v-model={scope.row.enabled}
          active-value={true}
          inactive-value={false}
          active-text={t("common.active")}
          inactive-text={t("common.locked")}
          inline-prompt
          style={switchStyle.value}
          onChange={() => onChange(scope as any)}
        />
      )
    },
    {
      label: t("common.createTime"),
      minWidth: 90,
      prop: "createTime",
      formatter: ({ createTime }) => formatDateTime(createTime)
    },
    {
      label: t("common.operation"),
      fixed: "right",
      width: 10,
      slot: "operation"
    }
  ]);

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
        console.error("获取角色数据失败:", error);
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
        console.error("获取岗位数据失败:", error);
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
      console.error("初始化数据失败:", error);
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

  // 重置的新密码
  const pwdForm = reactive<PwdFormData>({
    newPwd: ""
  });
  // 当前密码强度（0-4）
  const curScore = ref<number | undefined>();
  const roleOptions = ref<Role.Role[]>([]);
  const jobOptions = ref<User.Job[]>([]);

  function onChange({ row, index }: { row: UserRow; index: number }) {
    const originalEnabled = row.enabled;
    const newEnabled = !originalEnabled;

    ElMessageBox.confirm(
      t("pages.system.user.dialogs.statusConfirm", {
        action: newEnabled ? t("common.active") : t("common.locked"),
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
    )
      .then(() => {
        switchLoadMap.value[index] = Object.assign(
          {},
          switchLoadMap.value[index],
          {
            loading: true
          }
        );

        const updatedRow = { ...row, enabled: newEnabled };

        User.edit(updatedRow).finally(() => {
          switchLoadMap.value[index] = Object.assign(
            {},
            switchLoadMap.value[index],
            {
              loading: false
            }
          );
          message(t("pages.system.user.messages.statusUpdateSuccess"), {
            type: "success"
          });
          onSearch();
        });
      })
      .catch(() => {
        // 取消操作，不需要修改数据，因为我们没有直接修改原始数据
      });
  }

  function handleDelete(row: UserRow) {
    User.del([row.id])
      .then(() => {
        message(t("pages.system.user.messages.deleteSuccess", { id: row.id }), {
          type: "success"
        });
        onSearch();
      })
      .catch(error => {
        message(t("pages.system.user.messages.deleteFailed"), {
          type: "error"
        });
        console.error("删除用户失败:", error);
      });
  }

  function handleSizeChange(val: number) {
    pagination.pageSize = val;
    onSearch();
  }

  function handleCurrentChange(val: number) {
    pagination.currentPage = val;
    onSearch();
  }

  /** 当CheckBox选择项发生变化时会触发该事件 */
  function handleSelectionChange(val: UserRow[]) {
    selectedNum.value = val.length;
    // 重置表格高度
    tableRef.value.setAdaptive();
    if (val.length === 1) {
      userEdit.user = val[0];
    } else {
      userEdit.user = {} as Partial<UserRow>;
    }
  }

  /** 取消选择 */
  function onSelectionCancel() {
    selectedNum.value = 0;
    userEdit.user = {} as Partial<UserRow>;
    // 用于多选表格，清空用户的选择
    tableRef.value.getTableRef().clearSelection();
  }

  /** 批量删除 */
  function onbatchDel() {
    const curSelected = tableRef.value
      .getTableRef()
      .getSelectionRows() as UserRow[];
    if (curSelected.length === 0) {
      message(t("pages.system.user.messages.selectUsersToDelete"), {
        type: "warning"
      });
      return;
    }

    User.del(getKeyList(curSelected, "id"))
      .then(() => {
        message(
          t("pages.system.user.messages.batchDeleteSuccess", {
            ids: getKeyList(curSelected, "id")
          }),
          {
            type: "success"
          }
        );
        tableRef.value.getTableRef().clearSelection();
        onSearch();
      })
      .catch(error => {
        message(t("pages.system.user.messages.batchDeleteFailed"), {
          type: "error"
        });
        console.error("批量删除用户失败:", error);
      });
  }

  async function onSearch(): Promise<void> {
    loading.value = true;
    try {
      const queryType = new User.UserQueryCriteria();
      if (!isAllEmpty(form.blurry)) {
        queryType.blurry = form.blurry;
      }
      if (!isAllEmpty(form.enabled)) {
        queryType.enabled = form.enabled;
      }
      if (!isAllEmpty(form.createTime)) {
        queryType.createTime = form.createTime;
      }
      if (form.deptIds && form.deptIds.length > 0) {
        queryType.deptIds = form.deptIds;
      }
      queryType.page = pagination.currentPage - 1;
      queryType.size = pagination.pageSize;
      const data = await User.get(queryType);
      data.data.content.forEach(userFor => {
        userFor["roleOptionsId"] = userFor.roles.map(x => x.id);
        userFor["jobOptionsId"] = userFor.jobs.map(x => x.id);
      });
      dataList.value = data.data.content;
      pagination.total = data.data.totalElements;
    } catch (error) {
      message(t("pages.system.user.messages.fetchUsersFailed"), {
        type: "error"
      });
      console.error("获取用户列表失败:", error);
    } finally {
      loading.value = false;
    }
  }

  const resetForm = (formEl: { resetFields: () => void } | undefined) => {
    if (!formEl) return;
    formEl.resetFields();
    onSearch();
  };

  function onTreeSelect({
    id,
    menuIds
  }: {
    id: number;
    menuIds: (string | number)[];
  }) {
    form.deptId = id.toString();
    form.deptIds = menuIds.map(item => Number(item));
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
                  console.error("新增用户失败:", error);
                });
            } else {
              // 返回当前选中的行
              const editData =
                row == null || row.id == null
                  ? tableRef.value.getTableRef().getSelectionRows()
                  : userClone;
              User.edit(editData)
                .then(() => {
                  chores();
                })
                .catch(error => {
                  message(t("pages.system.user.messages.editUserFailed"), {
                    type: "error"
                  });
                  console.error("编辑用户失败:", error);
                });
            }
          }
        });
      }
    });
  }

  /** 上传头像 */
  function handleUpload(row: UserRow) {
    addDialog({
      title: t("pages.system.user.dialogs.uploadAvatarTitle"),
      width: "40%",
      draggable: true,
      closeOnClickModal: false,
      contentRenderer: () =>
        h(ReCropperPreview, {
          imgSrc: baseUrlHello(row.avatarPath),
          onCropper: ({ blob }: CropperResult) => (cropperBlob.value = blob)
        }),
      beforeSure: (done: () => void) => {
        const fd = new FormData();
        fd.append("file", cropperBlob.value, "test.png");
        Img.uploadPost(fd)
          .then((data: UploadResult) => {
            if (data) {
              User.updateAvatarByid({
                id: row.id,
                avatar: data?.data?.links?.url,
                key: data?.data?.key
              })
                .then(() => {
                  message(t("pages.system.user.messages.avatarUploadSuccess"), {
                    type: "success"
                  });
                })
                .catch(error => {
                  message(
                    t("pages.system.user.messages.avatarUpdateInfoFailed"),
                    {
                      type: "error"
                    }
                  );
                  console.error("更新头像信息失败:", error);
                });
            } else {
              message(t("pages.system.user.messages.avatarUploadFailed"), {
                type: "error"
              });
            }
          })
          .catch(error => {
            message(t("pages.system.user.messages.avatarUploadFailed"), {
              type: "error"
            });
            console.error("上传头像失败:", error);
          })
          .finally(() => {
            done();
            onSearch();
          });
      }
    });
  }

  watch(
    pwdForm,
    ({ newPwd }: PwdFormData) =>
      (curScore.value = isAllEmpty(newPwd) ? -1 : zxcvbn.check(newPwd).score)
  );

  /** 重置密码 */
  function handleReset(row: UserRow) {
    addDialog({
      title: t("pages.system.user.dialogs.resetPasswordTitle", {
        name: row.username
      }),
      width: "300px",
      draggable: true,
      closeOnClickModal: false,
      contentRenderer: () => (
        <div class="p-4">
          <p class="text-center mb-4">
            {t("pages.system.user.dialogs.resetPasswordConfirmPrefix")}
            <strong class="text-primary">{row.username}</strong>
            {t("pages.system.user.dialogs.resetPasswordConfirmSuffix")}
          </p>
          <p class="text-sm text-gray-500 text-center">
            {t("pages.system.user.dialogs.resetPasswordTip")}
          </p>
        </div>
      ),
      beforeSure: (done: () => void) => {
        User.resetPwd([row.id])
          .then(() => {
            message(
              t("pages.system.user.messages.resetPasswordSuccess", {
                name: row.username
              }),
              {
                type: "success"
              }
            );
          })
          .catch(error => {
            message(t("pages.system.user.messages.resetPasswordFailed"), {
              type: "error"
            });
            console.error("重置密码失败:", error);
          })
          .finally(() => {
            done();
            onSearch();
          });
      }
    });
  }
  /** 批量重置密码 */
  function handleResetBatch() {
    const curSelected = tableRef.value
      .getTableRef()
      .getSelectionRows() as UserRow[];
    if (curSelected.length === 0) {
      message(t("pages.system.user.messages.selectUsersToReset"), {
        type: "warning"
      });
      return;
    }

    addDialog({
      title: t("pages.system.user.dialogs.batchResetPasswordTitle"),
      width: "300px",
      draggable: true,
      closeOnClickModal: false,
      contentRenderer: () => (
        <div class="p-4">
          <p class="text-center mb-4">
            {t("pages.system.user.dialogs.batchResetPasswordConfirmPrefix")}
            <strong class="text-primary">{curSelected.length}</strong>
            {t("pages.system.user.dialogs.batchResetPasswordConfirmSuffix")}
          </p>
          <p class="text-sm text-gray-500 text-center">
            {t("pages.system.user.dialogs.resetPasswordTip")}
          </p>
        </div>
      ),
      beforeSure: (done: () => void) => {
        User.resetPwd(getKeyList(curSelected, "id"))
          .then(() => {
            message(
              t("pages.system.user.messages.batchResetPasswordSuccess", {
                count: curSelected.length
              }),
              {
                type: "success"
              }
            );
          })
          .catch(error => {
            message(t("pages.system.user.messages.batchResetPasswordFailed"), {
              type: "error"
            });
            console.error("批量重置密码失败:", error);
          })
          .finally(() => {
            done();
            onSearch();
          });
      }
    });
  }

  const exportClick = async (): Promise<void> => {
    // 定义导出API函数
    const exportApi = async (params: any, format: string) => {
      const requestUrl = `/api/users/download?format=${format}`;
      const config = { responseType: "blob" as const };
      const blob = await http.get<Blob, null>(requestUrl, null, config);
      return blob;
    };

    // 使用 ExportUtil 执行导出
    await ExportUtil.export({
      api: exportApi,
      params: form,
      format: "excel",
      fileName: `users_${new Date().getTime()}`,
      onLoading: _loading => {
        // 这里可以设置加载状态
      },
      onSuccess: () => {
        // 导出成功的额外处理
      },
      onError: error => {
        // 导出失败的额外处理
        console.error("导出失败:", error);
      }
    });
  };
  return {
    form,
    loading,
    columns,
    dataList,
    treeData,
    treeLoading,
    selectedNum,
    pagination,
    buttonClass,
    userEdit,
    onSearch,
    resetForm,
    onbatchDel,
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
