<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { ref, reactive } from "vue";
import LoginField from "./LoginField.vue";
import { message } from "@/utils/message";
import { registerRules, registerRulesRealTime } from "../utils/rule";
import type { FormInstance } from "element-plus";
import { useVerifyCode } from "../utils/verifyCode";
import { $t, transformI18n } from "@/plugins/i18n";
import { useUserStoreHook } from "@/store/modules/user";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import Lock from "~icons/ri/lock-fill";
import Iphone from "~icons/ep/iphone";
import User from "~icons/ri/user-3-fill";
import VerifyCodeButton from "./VerifyCodeButton.vue";
import { Logger } from "@/utils/http/modules/logger";

const { t } = useI18n();
const checked = ref(false);
const loading = ref(false);
const ruleForm = reactive({
  username: "",
  phone: "",
  verifyCode: "",
  password: "",
  repeatPassword: ""
});
const ruleFormRef = ref<FormInstance>();

const onUpdate = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  try {
    await formEl.validate();
    if (checked.value) {
      loading.value = true;
      // 减少延迟时间，提高用户体验
      setTimeout(() => {
        message(transformI18n($t("login.registerSuccess")), {
          type: "success"
        });
        loading.value = false;
      }, 500);
    } else {
      message(transformI18n($t("login.tickPrivacy")), { type: "warning" });
    }
  } catch (error) {
    Logger.error("Register failed:", error);
    loading.value = false;
  }
};

function onBack() {
  useVerifyCode().end();
  useUserStoreHook().SET_CURRENTPAGE(0);
}
</script>

<template>
  <el-form
    ref="ruleFormRef"
    :model="ruleForm"
    :rules="registerRulesRealTime"
    size="large"
  >
    <LoginField prop="username">
      <el-input
        v-model="ruleForm.username"
        clearable
        name="username"
        autocomplete="username"
        :placeholder="t('login.username')"
        :prefix-icon="useRenderIcon(User)"
      />
    </LoginField>

    <LoginField :delay="100" prop="phone">
      <el-input
        v-model="ruleForm.phone"
        clearable
        name="phone"
        autocomplete="tel"
        :placeholder="t('login.phone')"
        :prefix-icon="useRenderIcon(Iphone)"
      />
    </LoginField>

    <LoginField :delay="150" prop="verifyCode">
      <div class="w-full flex justify-between">
        <el-input
          v-model="ruleForm.verifyCode"
          clearable
          name="smsVerifyCode"
          autocomplete="one-time-code"
          :placeholder="t('login.smsVerifyCode')"
          :prefix-icon="useRenderIcon('ri:shield-keyhole-line')"
        />
        <VerifyCodeButton :form-ref="ruleFormRef" prop="phone" />
      </div>
    </LoginField>

    <LoginField :delay="200" prop="password">
      <el-input
        v-model="ruleForm.password"
        clearable
        show-password
        name="newPassword"
        autocomplete="new-password"
        :placeholder="t('login.password')"
        :prefix-icon="useRenderIcon(Lock)"
      />
    </LoginField>

    <LoginField :delay="250" prop="repeatPassword">
      <el-input
        v-model="ruleForm.repeatPassword"
        clearable
        show-password
        name="repeatPassword"
        autocomplete="new-password"
        :placeholder="t('login.sure')"
        :prefix-icon="useRenderIcon(Lock)"
      />
    </LoginField>

    <LoginField :delay="300">
      <el-checkbox v-model="checked">
        {{ t("login.readAccept") }}
      </el-checkbox>
      <el-button link type="primary">
        {{ t("login.privacyPolicy") }}
      </el-button>
    </LoginField>

    <LoginField :delay="350">
      <el-button
        class="w-full"
        size="default"
        type="primary"
        :loading="loading"
        @click="onUpdate(ruleFormRef)"
      >
        {{ t("login.definite") }}
      </el-button>
    </LoginField>

    <LoginField :delay="400">
      <el-button class="w-full" size="default" @click="onBack">
        {{ t("login.back") }}
      </el-button>
    </LoginField>
  </el-form>
</template>
