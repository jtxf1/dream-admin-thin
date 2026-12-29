<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { ReUploadForm } from "@/components/ReUploadForm";
import type { FormProps } from "./utils/types";

const { t } = useI18n();
const props = withDefaults(defineProps<FormProps>(), {
  formInline: () => ({
    name: ""
  })
});

const getUploadUrl = (form: { name?: string }) =>
  "localStorage?name=" + form.name;
</script>

<template>
  <ReUploadForm
    :formInline="props.formInline"
    :upload-url="getUploadUrl"
    show-name-field
    :name-label="t('pages.sysTools.storage.fields.name')"
    :name-placeholder="t('pages.sysTools.storage.placeholders.name')"
    :tip="t('pages.sysTools.storage.upload.sizeTip')"
  />
</template>
