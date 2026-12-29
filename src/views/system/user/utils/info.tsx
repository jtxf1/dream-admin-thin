import { ref, watch, reactive, computed } from "vue";
import { useI18n } from "vue-i18n";
//import { baseUrlAvatar } from "@/api/utils";
import { ZxcvbnFactory } from "@zxcvbn-ts/core";
const zxcvbn = new ZxcvbnFactory();
import { isAllEmpty, isNull, isEmail } from "@pureadmin/utils";
import { addDialog } from "@/components/ReDialog";
import { storageLocal } from "@pureadmin/utils";
import * as User from "@/api/system/user";
import {
  ElForm,
  ElInput,
  ElFormItem,
  ElProgress,
  ElButton
} from "element-plus";
import { message } from "@/utils/message";
import { formRulesPwd, formRulesEmail } from "./rule";
import type { FormInstance } from "element-plus";
import type { DataInfo } from "@/utils/auth";
import { putUserInfo } from "@/utils/auth";
import type { PaginationProps } from "@pureadmin/table";
import type { LogProps } from "./types";

export function useUser() {
  const { t } = useI18n();
  const ruleFormRef = ref();
  const emailButton = ref(false);
  const emailButtonLoading = ref(false);
  // 重置的新密码
  const pwdForm = reactive({
    newPwd: "",
    oldPwd: "",
    newPwdCop: ""
  });
  const pwdProgress = computed(() => [
    {
      color: "#e74242",
      text: t("pages.system.user.passwordStrength.veryWeak")
    },
    { color: "#EFBD47", text: t("pages.system.user.passwordStrength.weak") },
    {
      color: "#ffa500",
      text: t("pages.system.user.passwordStrength.medium")
    },
    { color: "#1bbf1b", text: t("pages.system.user.passwordStrength.strong") },
    {
      color: "#008000",
      text: t("pages.system.user.passwordStrength.veryStrong")
    }
  ]);
  const ruleEmailFormRef = ref();

  // 重置的新邮箱
  const emailForm = reactive({
    pwd: "",
    code: "",
    email: ""
  });
  // 当前密码强度（0-4）
  const curScore = ref();
  const form = reactive({
    // 左侧部门树的id
    deptId: "",
    username: "",
    createTime: "",
    phone: "",
    status: ""
  });
  /** 用户信息 */
  const userInfo = computed(() => {
    return storageLocal().getItem<DataInfo<Date>>("user-info")?.user;
  });
  /** 获取邮箱验证码 */
  const getEmailCode = email => {
    emailButtonLoading.value = true;
    setTimeout(() => {
      emailButtonLoading.value = false; // 60秒后恢复
    }, 60000);
    if (isNull(email)) {
      message(t("pages.system.user.messages.emailRequired"), {
        type: "error"
      });
    } else if (!isEmail(email)) {
      message(t("pages.system.user.messages.emailInvalid"), {
        type: "error"
      });
    } else {
      User.resetEmail(email)
        .then(() => {
          message(t("pages.system.user.messages.verificationCodeSent"), {
            type: "success"
          });
        })
        .catch(error => {
          message(`${error}`, {
            type: "error"
          });
        });
    }
  };
  watch(
    pwdForm,
    ({ newPwd }) =>
      (curScore.value = isAllEmpty(newPwd) ? -1 : zxcvbn.check(newPwd).score)
  );
  /** 重置密码 */
  function handleReset() {
    addDialog({
      title: t("pages.system.user.dialogs.resetPasswordTitle", {
        name: userInfo.value.nickName
      }),
      width: "30%",
      draggable: true,
      closeOnClickModal: false,
      contentRenderer: () => (
        <>
          <ElForm
            ref={ruleFormRef}
            model={pwdForm}
            {...{ rules: formRulesPwd }}
          >
            <ElFormItem
              prop="oldPwd"
              label={t("pages.system.user.fields.oldPasswordLabel")}
            >
              <ElInput
                clearable
                show-password
                type="password"
                v-model={pwdForm.oldPwd}
                placeholder={t("pages.system.user.placeholders.oldPassword")}
              />
            </ElFormItem>
            <ElFormItem
              prop="newPwd"
              label={t("pages.system.user.fields.newPasswordLabel")}
            >
              <ElInput
                clearable
                show-password
                type="password"
                v-model={pwdForm.newPwd}
                placeholder={t("pages.system.user.placeholders.newPassword")}
              />
            </ElFormItem>
            <div class="mt-4 flex">
              {pwdProgress.value.map(({ color, text }, idx) => (
                <div
                  class="w-[19vw]"
                  style={{ marginLeft: idx !== 0 ? "4px" : 0 }}
                >
                  <ElProgress
                    striped
                    striped-flow
                    duration={curScore.value === idx ? 6 : 0}
                    percentage={curScore.value >= idx ? 100 : 0}
                    color={color}
                    stroke-width={10}
                    show-text={false}
                  />
                  <p
                    class="text-center"
                    style={{ color: curScore.value === idx ? color : "" }}
                  >
                    {text}
                  </p>
                </div>
              ))}
            </div>
            <ElFormItem
              prop="newPwdCop"
              label={t("pages.system.user.fields.confirmPasswordLabel")}
            >
              <ElInput
                clearable
                show-password
                type="password"
                v-model={pwdForm.newPwdCop}
                placeholder={t(
                  "pages.system.user.placeholders.confirmPassword"
                )}
              />
            </ElFormItem>
          </ElForm>
        </>
      ),
      closeCallBack: () =>
        Object.assign(pwdForm, {
          newPwd: "",
          oldPwd: "",
          newPwdCop: ""
        }),
      beforeSure: done => {
        ruleFormRef.value.validate(valid => {
          if (valid) {
            if (pwdForm.newPwd !== pwdForm.newPwdCop) {
              message(t("pages.system.user.messages.passwordMismatch"), {
                type: "error"
              });
            } else {
              // 表单规则校验通过
              message(
                t("pages.system.user.messages.passwordUpdateSuccess", {
                  name: userInfo.value.nickName
                }),
                {
                  type: "success"
                }
              );
              // 根据实际业务使用pwdForm.newPwd和row里的某些字段去调用重置用户密码接口即可
              done(); // 关闭弹框
            }
          }
        });
      }
    });
  }
  /** 更换邮箱 */
  function handleResetEmail() {
    addDialog({
      title: t("pages.system.user.dialogs.changeEmailTitle", {
        name: userInfo.value.nickName
      }),
      width: "20%",
      draggable: true,
      closeOnClickModal: false,
      contentRenderer: () => (
        <>
          <ElForm
            ref={ruleEmailFormRef}
            model={emailForm}
            {...{ rules: formRulesEmail(emailButton) }}
          >
            <ElFormItem
              prop="email"
              label={t("pages.system.user.fields.newEmailLabel")}
            >
              <ElInput
                clearable
                type="email"
                v-model={emailForm.email}
                placeholder={t("pages.system.user.placeholders.email")}
              />
            </ElFormItem>
            <ElFormItem
              prop="code"
              label={t("pages.system.user.fields.codeLabel")}
            >
              <ElInput
                clearable
                type="number"
                min={100000}
                max={999999}
                controls={false}
                v-model={emailForm.code}
                placeholder={t("pages.system.user.placeholders.code")}
                v-slots={{
                  append: () => (
                    <ElButton
                      onClick={() => getEmailCode(emailForm.email)}
                      loading={emailButtonLoading.value}
                      disabled={emailButton.value}
                    >
                      {t("pages.system.user.actions.getCode")}
                    </ElButton>
                  )
                }}
              ></ElInput>
            </ElFormItem>
            <ElFormItem
              prop="pwd"
              label={t("pages.system.user.fields.currentPasswordLabel")}
            >
              <ElInput
                clearable
                show-password
                type="password"
                v-model={emailForm.pwd}
                placeholder={t(
                  "pages.system.user.placeholders.currentPassword"
                )}
              />
            </ElFormItem>
          </ElForm>
        </>
      ),
      closeCallBack: () =>
        Object.assign(emailForm, {
          pwd: "",
          code: "",
          email: ""
        }),
      beforeSure: done => {
        ruleEmailFormRef.value.validate(valid => {
          if (valid) {
            User.updateEmail({
              code: emailForm.code,
              pass: emailForm.pwd,
              email: emailForm.email
            })
              .then(() => {
                const info =
                  storageLocal().getItem<DataInfo<Date>>("user-info");
                info.user.email = emailForm.email;
                storageLocal().setItem("user-info", info);
                // 表单规则校验通过
                message(
                  t("pages.system.user.messages.emailUpdateSuccess", {
                    name: userInfo.value?.nickName
                  }),
                  {
                    type: "success"
                  }
                );
                // 根据实际业务使用pwdForm.newPwd和row里的某些字段去调用重置用户密码接口即可
                done(); // 关闭弹框
              })
              .catch(error => {
                message(t("pages.system.user.messages.codeError", { error }), {
                  type: "error"
                });
              });
          }
        });
      }
    });
  }
  //更新用户信息
  const submitEditUser = async (formEl: FormInstance | undefined, userI) => {
    if (!formEl) return;
    await formEl.validate(valid => {
      if (valid) {
        User.editUser(userI);
        putUserInfo(userI);
      }
    });
  };

  const columns = computed<TableColumnList>(() => [
    {
      label: t("pages.system.user.fields.action"),
      prop: "description",
      minWidth: 140
    },
    {
      label: "IP",
      prop: "requestIp",
      minWidth: 120
    },
    {
      label: t("pages.system.user.fields.ipSource"),
      prop: "address",
      minWidth: 120
    },
    {
      label: t("pages.system.user.fields.browser"),
      prop: "browser",
      minWidth: 120
    },
    {
      label: t("pages.system.user.fields.time"),
      prop: "time",
      minWidth: 100,
      cellRenderer: scope => (
        <el-text
          type={
            scope.row.time <= 300
              ? "success"
              : scope.row.time > 1000
                ? "danger"
                : "warning"
          }
        >
          {scope.row.time}ms
        </el-text>
      )
    },
    {
      label: t("common.createDate"),
      prop: "createTime",
      minWidth: 160
    }
  ]);

  const loading = ref(true);

  const dataList = ref();
  /** 分页配置 */
  const pagination = reactive<PaginationProps>({
    total: 0,
    pageSize: 10,
    pageSizes: [10, 20, 50],
    currentPage: 1,
    align: "left",
    background: true
  });

  function handleSizeChange(val: number) {
    pagination.pageSize = val;
    getLogs();
  }

  function handleCurrentChange(val: number) {
    pagination.currentPage = val;
    getLogs();
  }
  function getLogs() {
    User.getLog<LogProps>({
      page: pagination.currentPage - 1,
      size: pagination.pageSize
    })
      .then(res => {
        dataList.value = res.data.content;
        pagination.total = res.data.totalElements;
      })
      .finally(() => {
        loading.value = false;
      });
  }

  return {
    form,
    userInfo,
    pagination,
    columns,
    dataList,
    loading,
    handleReset,
    handleResetEmail,
    submitEditUser,
    handleSizeChange,
    handleCurrentChange,
    getLogs
  };
}
