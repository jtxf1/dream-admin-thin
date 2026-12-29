<script setup lang="ts">
import { reactive } from "vue";
import { useI18n } from "vue-i18n";
import { formUpload } from "@/api/maint/database";
import { message } from "@/utils/message";
import { createFormData } from "@pureadmin/utils";
import { ReFileUpload } from "@/components/ReFileUpload";
import { useDialogForm } from "@/hooks/useDialogForm";
import type { FormInstance, UploadUserFile } from "element-plus";
import type {
  IReUploadFormEmits,
  IReUploadFormProps,
  IUploadFormInline
} from "./types";

defineOptions({
  name: "ReUploadForm"
});

const props = withDefaults(defineProps<IReUploadFormProps>(), {
  showNameField: false
});
const emit = defineEmits<IReUploadFormEmits>();
const { t } = useI18n();
const { ruleFormRef, newFormInline, getRef } = useDialogForm(props);
const validateForm = reactive<{
  fileList: UploadUserFile[];
  name: string;
}>({
  fileList: [],
  name: props.formInline.name ?? ""
});

const submitForm = (formEl?: FormInstance) => {
  if (!formEl) return;
  formEl.validate(valid => {
    if (!valid) return;
    // 多个 file 在一个接口同时上传
    const formData = createFormData({
      file: validateForm.fileList.map(file => ({ raw: file.raw }))[0],
      id: newFormInline.value.id
    });
    const uploadForm: IUploadFormInline = {
      ...newFormInline.value,
      name: validateForm.name
    };
    const uploadUrl =
      typeof props.uploadUrl === "function"
        ? props.uploadUrl(uploadForm)
        : props.uploadUrl;
    formUpload(formData, uploadUrl)
      .then(success => {
        if (success) {
          message(t("components.upload.submitSuccess"), { type: "success" });
          emit("success");
        } else {
          message(t("components.upload.submitFailed"));
        }
      })
      .catch(error => {
        message(t("components.upload.submitError", { error: String(error) }), {
          type: "error"
        });
      });
  });
};

const resetForm = (formEl?: FormInstance) => {
  if (!formEl) return;
  formEl.resetFields();
};
defineExpose({ getRef });
</script>

<template>
  <el-form ref="ruleFormRef" :model="validateForm" label-width="82px">
    <el-row>
      <el-col v-if="props.showNameField" :value="30" :xs="24" :sm="24">
        <el-form-item
          :label="props.nameLabel ?? t('common.name')"
          prop="name"
          :rules="[
            {
              required: true,
              message: t('pages.sysTools.storage.rules.fileNameRequired')
            }
          ]"
        >
          <el-input
            v-model="validateForm.name"
            clearable
            :placeholder="props.namePlaceholder"
          />
        </el-form-item>
      </el-col>
      <el-col :value="30" :xs="24" :sm="24">
        <el-form-item
          :label="t('components.upload.attachment')"
          prop="fileList"
          :rules="[
            {
              required: true,
              message: t('components.upload.attachmentRequired')
            }
          ]"
        >
          <ReFileUpload
            v-model:file-list="validateForm.fileList"
            :tip="props.tip ?? t('components.upload.sqlTip')"
          />
        </el-form-item>
      </el-col>
      <el-col :value="22" :xs="24" :sm="24">
        <el-form-item>
          <el-button type="primary" text bg @click="submitForm(ruleFormRef)">
            {{ t("components.upload.submit") }}
          </el-button>
          <el-button text bg @click="resetForm(ruleFormRef)">
            {{ t("common.reset") }}
          </el-button>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>
