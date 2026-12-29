<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { ref, reactive } from "vue";
import LoginField from "./LoginField.vue";
import { phoneRules } from "../utils/rule";
import type { FormInstance } from "element-plus";
import { $t, transformI18n } from "@/plugins/i18n";
import { useVerifyCode } from "../utils/verifyCode";
import { useUserStoreHook } from "@/store/modules/user";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import Iphone from "~icons/ep/iphone";
import { handleError, handleSuccess } from "../utils/errorHandler";
import { useCachedRenderIcon } from "../utils/iconCache";
import VerifyCodeButton from "./VerifyCodeButton.vue";

const { t } = useI18n();
const loading = ref(false);
const ruleForm = reactive({
  phone: "",
  verifyCode: ""
});
const ruleFormRef = ref<FormInstance>();

const onLogin = async (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  try {
    await formEl.validate();
    loading.value = true;
    setTimeout(() => {
      handleSuccess("login.loginSuccess");
      loading.value = false;
    }, 2000);
  } catch (error) {
    handleError(error);
    loading.value = false;
  }
};

function onBack() {
  useVerifyCode().end();
  useUserStoreHook().SET_CURRENTPAGE(0);
}
</script>

<template>
  <el-form ref="ruleFormRef" :model="ruleForm" :rules="phoneRules" size="large">
    <LoginField prop="phone">
      <el-input
        v-model="ruleForm.phone"
        clearable
        name="phone"
        autocomplete="tel"
        :placeholder="t('login.phone')"
        :prefix-icon="useCachedRenderIcon(Iphone)"
      />
    </LoginField>

    <LoginField :delay="100" prop="verifyCode">
      <div class="w-full flex justify-between">
        <el-input
          v-model="ruleForm.verifyCode"
          clearable
          name="smsVerifyCode"
          autocomplete="one-time-code"
          :placeholder="t('login.smsVerifyCode')"
          :prefix-icon="useCachedRenderIcon('ri:shield-keyhole-line')"
        />
        <VerifyCodeButton :form-ref="ruleFormRef" prop="phone" />
      </div>
    </LoginField>

    <LoginField :delay="150">
      <el-button
        class="w-full"
        size="default"
        type="primary"
        :loading="loading"
        @click="onLogin(ruleFormRef)"
      >
        {{ t("login.login") }}
      </el-button>
    </LoginField>

    <LoginField :delay="200">
      <el-button class="w-full" size="default" @click="onBack">
        {{ t("login.back") }}
      </el-button>
    </LoginField>
  </el-form>
</template>
