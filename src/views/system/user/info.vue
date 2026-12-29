<script setup lang="ts">
import { ref, reactive } from "vue";
import { useI18n } from "vue-i18n";
import type { TabsPaneContext } from "element-plus";
import { useUser } from "./utils/info";
import type { FormInstance } from "element-plus";
import { isPhone, deviceDetection } from "@pureadmin/utils";
import ReCropperPreview from "@/components/ReCropperPreview";
import { baseUrlAvatar } from "@/api/utils";
import * as Img from "@/api/tools/img";
import * as User from "@/api/system/user";
import { message } from "@/utils/message";
import { storageLocal } from "@pureadmin/utils";
import type { DataInfo } from "@/utils/auth";
import { baseUrlHello } from "@/api/utils";

import Check from "~icons/ep/avatar";
import SignIn from "~icons/ri/login-box-line";
import NodeTree from "~icons/ri/node-tree";
import Phone from "~icons/ep/iphone";
import Mail from "~icons/ri/mail-fill";
import Secure from "~icons/ri/secure-payment-fill";

const { t } = useI18n();
const activeName = ref("first");
const cropRef = ref();
const isDisabled = ref(false);
const isShow = ref(false);
const cropperBlob = ref();
const handleClick = (tab: TabsPaneContext, event: Event) => {
  if (tab.paneName === "second") {
    getLogs();
  }
};
const ruleFormRef = ref<FormInstance>();
const {
  userInfo,
  pagination,
  columns,
  loading,
  dataList,
  handleReset,
  handleResetEmail,
  submitEditUser,
  handleSizeChange,
  handleCurrentChange,
  getLogs
} = useUser();

const user = reactive(userInfo.value);
defineOptions({
  name: "UserInfo"
});

const imgSrcHead = ref(user.avatarPath);
const onChange = () => {
  cropperBlob.value = undefined;
  isShow.value = true;
  /* const reader = new FileReader();
  reader.onload = e => {
    imgSrc.value = e.target.result as string;
    isShow.value = true;
  };
  reader.readAsDataURL(uploadFile.raw); */
};
const onCropper = ({ blob }) => (cropperBlob.value = blob);
const handleClose = () => {
  isShow.value = false;
};
const handleSubmitImage = () => {
  if (!cropperBlob.value) {
    message(t("pages.system.user.messages.avatarCropRequired"), {
      type: "warning"
    });
    return;
  }
  isDisabled.value = true;
  const ext =
    cropperBlob.value.type === "image/jpeg"
      ? "jpg"
      : cropperBlob.value.type === "image/webp"
        ? "webp"
        : "png";
  const fd = new FormData();
  fd.append("file", cropperBlob.value, `avatar.${ext}`);
  Img.uploadPost(fd)
    .then(data => {
      if (data) {
        User.updateAvatarByid({
          id: user.id,
          avatar: data?.data?.links?.url,
          key: data?.data?.key
        })
          .then(data1 => {
            if (data1) {
              message(t("pages.system.user.messages.avatarUpdateSuccess"), {
                type: "success"
              });
              const info = storageLocal().getItem<DataInfo<Date>>("user-info");
              // 假设 data 的类型是 { data: { avatarName: string } }
              const result = data1 as {
                data: { avatarName: string; avatar: string };
              };
              info.user.avatarName = result?.data?.avatarName;
              info.user.avatarPath = result?.data?.avatar;
              imgSrcHead.value = baseUrlAvatar(result?.data?.avatar);
              storageLocal().setItem("user-info", info);

              handleClose();
            } else {
              message(t("pages.system.user.messages.avatarUpdateFailed"));
            }
            isDisabled.value = false;
          })
          .catch(error => {
            message(t("pages.system.user.messages.submitError", { error }), {
              type: "error"
            });
            isDisabled.value = false;
          });
      } else {
        message(t("pages.system.user.messages.avatarUpdateFailed"), {
          type: "error"
        });
        isDisabled.value = false;
      }
    })
    .catch(() => {
      message(t("pages.system.user.messages.avatarUpdateFailed"), {
        type: "error"
      });
      isDisabled.value = false;
    });
};
</script>

<template>
  <div>
    <el-row :gutter="30">
      <el-col :xs="24" :sm="24" :md="8" :lg="6" :xl="5">
        <div class="grid-content">
          <el-card class="box-card">
            <template #header>
              <div class="card-header">
                <span>{{ t("pages.system.user.info.personalInfo") }}</span>
              </div>
            </template>
            <div class="avatar-upload" @click="onChange">
              <el-avatar
                :size="80"
                :src="imgSrcHead ? baseUrlHello(imgSrcHead) : undefined"
              >
                <img v-if="imgSrcHead" :src="baseUrlHello(imgSrcHead)" />
              </el-avatar>
            </div>

            <ul class="user-info">
              <li>
                <div style="height: 100%">
                  <IconifyIconOffline class="check-zh" :icon="SignIn" />
                  {{ t("pages.system.user.info.loginAccount") }}
                  <div class="user-right">{{ userInfo.username }}</div>
                </div>
              </li>
              <li>
                <IconifyIconOffline class="check-zh" :icon="Check" />
                {{ t("pages.system.user.fields.nickName") }}
                <div class="user-right">{{ userInfo.nickName }}</div>
              </li>
              <li>
                <IconifyIconOffline class="check-zh" :icon="NodeTree" />
                {{ t("pages.system.user.info.dept") }}
                <div class="user-right">{{ userInfo.dept.name }}</div>
              </li>
              <li>
                <IconifyIconOffline class="check-zh" :icon="Phone" />
                {{ t("pages.system.user.fields.phone") }}
                <div class="user-right">{{ userInfo.phone }}</div>
              </li>
              <li>
                <IconifyIconOffline class="check-zh" :icon="Mail" />
                {{ t("pages.system.user.info.email") }}
                <div class="user-right">{{ userInfo.email }}</div>
              </li>
              <li>
                <IconifyIconOffline class="check-zh" :icon="Secure" />
                {{ t("pages.system.user.info.securitySettings") }}
                <div class="user-right">
                  <a @click="handleReset">{{
                    t("pages.system.user.info.changePassword")
                  }}</a>

                  <a @click="handleResetEmail">{{
                    t("pages.system.user.info.changeEmail")
                  }}</a>
                </div>
              </li>
            </ul>
          </el-card>
        </div>
      </el-col>
      <el-col :xs="24" :sm="24" :md="16" :lg="18" :xl="19"
        ><div class="grid-content">
          <el-tabs
            v-model="activeName"
            class="demo-tabs grid-content"
            @tab-click="handleClick"
          >
            <el-tab-pane
              :label="t('pages.system.user.info.profileTab')"
              name="first"
            >
              <el-form
                ref="ruleFormRef"
                :model="user"
                style="margin-top: 10px"
                size="small"
                label-width="65px"
              >
                <el-form-item
                  :label="t('pages.system.user.fields.nickNameLabel')"
                  prop="nickName"
                  :rules="[
                    {
                      required: true,
                      message: t(
                        'pages.system.user.rules.nickNameShortRequired'
                      ),
                      trigger: 'blur'
                    },
                    {
                      min: 3,
                      max: 12,
                      message: t('pages.system.user.rules.nickNameLength'),
                      trigger: 'blur'
                    }
                  ]"
                >
                  <el-input
                    v-model="user.nickName"
                    clearable
                    style="width: 35%"
                  />
                  <span
                    style="margin-left: 10px; color: var(--el-color-warning)"
                    >{{ t("pages.system.user.info.nickNameTip") }}</span
                  >
                </el-form-item>
                <el-form-item
                  :label="t('pages.system.user.fields.phoneLabel')"
                  prop="phone"
                  :rules="[
                    {
                      required: true,
                      message: t('pages.system.user.rules.phoneRequired'),
                      trigger: 'blur'
                    },
                    {
                      required: true,
                      validator: (rule, value, callback) => {
                        if (value === '') {
                          callback(
                            new Error(
                              t('pages.system.user.rules.phoneRequired')
                            )
                          );
                        } else if (!isPhone(value)) {
                          callback(
                            new Error(t('pages.system.user.rules.phoneInvalid'))
                          );
                        } else {
                          callback();
                        }
                      },
                      trigger: 'blur'
                    }
                  ]"
                >
                  <el-input v-model="user.phone" clearable style="width: 35%" />
                  <span
                    style="margin-left: 10px; color: var(--el-color-warning)"
                    >{{ t("pages.system.user.info.phoneTip") }}</span
                  >
                </el-form-item>
                <el-form-item
                  :label="t('pages.system.user.fields.gender')"
                  prop="gender"
                >
                  <el-radio-group v-model="user.gender">
                    <el-radio label="男" value="男">{{
                      t("common.male")
                    }}</el-radio>
                    <el-radio label="女" value="女">{{
                      t("common.female")
                    }}</el-radio>
                  </el-radio-group>
                </el-form-item>
                <el-form-item>
                  <el-button
                    type="primary"
                    @click="submitEditUser(ruleFormRef, user)"
                    >{{ t("pages.system.user.info.saveConfig") }}</el-button
                  >
                </el-form-item>
              </el-form>
            </el-tab-pane>
            <el-tab-pane
              :label="t('pages.system.user.info.logsTab')"
              name="second"
            >
              <pure-table
                ref="tableRef"
                adaptive
                stripe
                align-whole="center"
                table-layout="auto"
                showOverflowTooltip
                :tooltip-options="{
                  placement: 'top',
                  showAfter: 0,
                  popperClass: 'table-cell-tooltip'
                }"
                :loading="loading"
                :data="dataList"
                :columns="columns"
                :pagination="pagination"
                @page-size-change="handleSizeChange"
                @page-current-change="handleCurrentChange"
              />
            </el-tab-pane>
          </el-tabs></div
      ></el-col>
    </el-row>
    <el-dialog
      v-model="isShow"
      width="min(90vw, 720px)"
      :title="t('pages.system.user.info.editAvatar')"
      destroy-on-close
      :closeOnClickModal="false"
      :before-close="handleClose"
      :fullscreen="deviceDetection()"
    >
      <ReCropperPreview
        ref="cropRef"
        :imgSrc="imgSrcHead ? baseUrlHello(imgSrcHead) : ''"
        @cropper="onCropper"
      />
      <template #footer>
        <div class="dialog-footer">
          <el-button bg text :disabled="isDisabled" @click="handleClose">{{
            t("common.cancel")
          }}</el-button>
          <el-button
            bg
            text
            type="primary"
            :disabled="isDisabled"
            @click="handleSubmitImage"
          >
            {{ t("common.ok") }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.grid-content {
  min-height: 36px;
  border-radius: 4px;
}

:deep(.demo-tabs > .el-tabs__content) {
  padding: 16px;
  color: var(--el-text-color-regular);
}

.avatar-upload {
  display: inline-block;
  width: 100%;
  text-align: center;
  cursor: pointer;
  outline: none;
}

.user-info {
  padding-left: 0;
  list-style: none;

  li {
    padding: 11px 0;
    font-size: 13px;
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  .user-right {
    float: right;

    a {
      color: var(--el-color-primary);
    }
  }
}

.check-zh {
  display: unset;
}
</style>
