<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { ReUploadForm } from "@/components/ReUploadForm";
import type { FormProps } from "./utils/types";

const { t } = useI18n();
const props = withDefaults(defineProps<FormProps>(), {
  formInline: () => ({
    id: ""
  })
});
</script>

<template>
  <ReUploadForm
    :formInline="props.formInline"
    upload-url="database/upload"
    :tip="t('components.upload.sqlTip')"
  />
</template>
