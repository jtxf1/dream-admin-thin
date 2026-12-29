<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { FormInstance, FormItemProp } from "element-plus";
import { useVerifyCode } from "../utils/verifyCode";

defineOptions({
  name: "VerifyCodeButton"
});

const props = defineProps<{
  formRef?: FormInstance;
  prop: FormItemProp;
  countdown?: number;
}>();

const { t } = useI18n();
const { isDisabled, text } = useVerifyCode();

const handleClick = () => {
  useVerifyCode().start(props.formRef, props.prop, props.countdown);
};
</script>

<template>
  <el-button :disabled="isDisabled" class="ml-2" @click="handleClick">
    {{ text.length > 0 ? text + t("login.info") : t("login.getVerifyCode") }}
  </el-button>
</template>
