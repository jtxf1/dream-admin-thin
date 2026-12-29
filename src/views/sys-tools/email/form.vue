<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import ReCol from "@/components/ReCol";
import ReFormItem from "@/components/ReFormItem/src/index.vue";
import { message } from "@/utils/message";
import { CRUD } from "@/api/utils";
import { formRules } from "./utils/rule";
import { FormProps } from "./utils/types";

const { t } = useI18n();
const props = withDefaults(defineProps<FormProps>(), {
  formInline: () => ({
    id: 0,
    fromUser: ""
  })
});

const ruleFormRef = ref();
const newFormInline = ref(props.formInline);

const submitForm = formEl => {
  formEl.validate(valid => {
    if (valid) {
      CRUD.put("email", {
        data: newFormInline.value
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
defineExpose({ getRef });
</script>

<template>
  <el-form ref="ruleFormRef" :model="newFormInline" label-width="102px">
    <el-row :gutter="30">
      <re-col :value="20" :xs="24" :sm="24">
        <ReFormItem
          label-width="auto"
          :label="t('pages.sysTools.email.fields.fromUser')"
          prop="fromUser"
          :rules="formRules.fromUser"
        >
          <el-input
            v-model="newFormInline.fromUser"
            clearable
            :placeholder="t('pages.sysTools.email.placeholders.fromUser')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="20" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.sysTools.email.fields.user')"
          prop="user"
          :rules="formRules.user"
        >
          <el-input
            v-model="newFormInline.user"
            clearable
            :placeholder="t('pages.sysTools.email.placeholders.user')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="20" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.sysTools.email.fields.pass')"
          prop="pass"
          :rules="formRules.pass"
        >
          <el-input
            v-model="newFormInline.pass"
            clearable
            show-password
            :placeholder="t('pages.sysTools.email.placeholders.pass')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="20" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.sysTools.email.fields.host')"
          prop="host"
          :rules="formRules.host"
        >
          <el-input
            v-model="newFormInline.host"
            clearable
            :placeholder="t('pages.sysTools.email.placeholders.host')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="20" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.sysTools.email.fields.port')"
          prop="port"
          :rules="formRules.port"
        >
          <el-input
            v-model="newFormInline.port"
            clearable
            :placeholder="t('pages.sysTools.email.placeholders.port')"
          />
        </ReFormItem>
      </re-col>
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
