<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import ReCol from "@/components/ReCol";
import { message } from "@/utils/message";
import { CRUD } from "@/api/utils";
import { formRules } from "./utils/rule";
import { FormProps } from "./utils/types";
import { EditorUpload } from "@/views/components/editor/components";

const { t } = useI18n();
const props = withDefaults(defineProps<FormProps>(), {
  formInline: () => ({
    content: ""
  })
});

const ruleFormRef = ref();
const newFormInline = ref(props.formInline);

const submitForm = formEl => {
  formEl.validate(valid => {
    if (valid) {
      CRUD.post("email", {
        data: {
          subject: newFormInline.value.subject,
          tos: newFormInline.value.tos,
          content: newFormInline.value.content
        }
      })
        .then(success => {
          if (success) {
            message(t("pages.sysTools.email.messages.submitSuccess"), {
              type: "success"
            });
          } else {
            message(t("pages.sysTools.email.messages.submitFailed"));
          }
        })
        .catch(error => {
          message(
            t("pages.sysTools.email.messages.submitError", {
              error: String(error)
            }),
            { type: "error" }
          );
        });
    } else {
      return false;
    }
  });
};
function getRef() {
  return ruleFormRef.value;
}

const handleContentUpdate = content => {
  newFormInline.value.content = content;
  // 这里可以处理实时获取到的编辑器内容
};
defineExpose({ getRef });
</script>

<template>
  <el-form
    ref="ruleFormRef"
    :model="newFormInline"
    :rules="formRules"
    label-width="102px"
  >
    <el-row :gutter="30">
      <re-col :value="20" :xs="24" :sm="24">
        <el-form-item
          label-width="auto"
          :label="t('pages.sysTools.email.fields.subject')"
          prop="subject"
        >
          <el-input
            v-model="newFormInline.subject"
            clearable
            :placeholder="t('pages.sysTools.email.placeholders.subject')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="20" :xs="24" :sm="24">
        <el-form-item :label="t('pages.sysTools.email.fields.tos')" prop="tos">
          <el-input
            v-model="newFormInline.tos"
            clearable
            :placeholder="t('pages.sysTools.email.placeholders.tos')"
          />
        </el-form-item>
      </re-col>
      <br />
      <el-form-item prop="content">
        <EditorUpload
          v-model="newFormInline.content"
          @update:content="handleContentUpdate"
        />
      </el-form-item>
      <el-col :value="22" :xs="24" :sm="24">
        <el-form-item>
          <el-button type="primary" text bg @click="submitForm(ruleFormRef)">
            {{ t("common.submit") }}
          </el-button>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>
