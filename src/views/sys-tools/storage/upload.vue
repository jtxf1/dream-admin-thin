<script setup lang="ts">
import { reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { formUpload } from "@/api/maint/database";
import { message } from "@/utils/message";
import { createFormData } from "@pureadmin/utils";
import { ReFileUpload } from "@/components/ReFileUpload";
import type { FormInstance, UploadUserFile } from "element-plus";
import type { FormProps } from "./utils/types";
import { formRules } from "./utils/rule";

const { t } = useI18n();
const props = withDefaults(defineProps<FormProps>(), {
  formInline: () => ({
    name: ""
  })
});
const ruleFormRef = ref<FormInstance>();
const newFormInline = ref(props.formInline);
function getRef() {
  return ruleFormRef.value;
}
const validateForm = reactive<{
  fileList: UploadUserFile[];
  date: string;
  name: string;
}>({
  fileList: [],
  date: "",
  name: newFormInline.value.name
});

const submitForm = (formEl?: FormInstance) => {
  if (!formEl) return;
  formEl.validate(valid => {
    if (!valid) return;
    // 多个 file 在一个接口同时上传
    const formData = createFormData({
      file: validateForm.fileList.map(file => ({ raw: file.raw }))[0], // file 文件
      id: newFormInline.value.id // 别的字段
    });

    formUpload(formData, "localStorage?name=" + validateForm.name)
      .then(success => {
        if (success) {
          message(t("components.upload.submitSuccess"), { type: "success" });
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
  <el-form
    ref="ruleFormRef"
    :rules="formRules"
    :model="validateForm"
    label-width="82px"
  >
    <el-row>
      <el-col :value="30" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.sysTools.storage.fields.name')"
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
            :placeholder="t('pages.sysTools.storage.placeholders.name')"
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
            :tip="t('pages.sysTools.storage.upload.sizeTip')"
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
