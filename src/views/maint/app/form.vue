<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import ReCol from "@/components/ReCol";
import ReFormItem from "@/components/ReFormItem/src/index.vue";
import { useFormRules } from "./utils/rule";
import { FormProps } from "./utils/types";

const { t } = useI18n();
const formRules = useFormRules();
const props = withDefaults(defineProps<FormProps>(), {
  formInline: () => ({
    id: 0,
    name: "",
    uploadPath: "",
    deployPath: "",
    backupPath: "",
    port: 0,
    startScript: "",
    deployScript: ""
  })
});

const ruleFormRef = ref();
const newFormInline = ref(props.formInline);

function getRef() {
  return ruleFormRef.value;
}
defineExpose({ getRef });
</script>

<template>
  <el-form ref="ruleFormRef" :model="newFormInline" label-width="82px">
    <el-row :gutter="30">
      <re-col :value="20" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.maint.app.fields.name')"
          prop="name"
          :rules="formRules.name"
        >
          <el-input
            v-model="newFormInline.name"
            clearable
            :placeholder="t('pages.maint.app.fields.namePlaceholder')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="10" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.maint.app.fields.port')"
          prop="port"
          :rules="formRules.port"
        >
          <el-input-number
            v-model="newFormInline.port"
            clearable
            :placeholder="t('pages.maint.app.fields.portPlaceholder')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="20" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.maint.app.fields.uploadPath')"
          prop="uploadPath"
          :rules="formRules.uploadPath"
        >
          <el-input
            v-model="newFormInline.uploadPath"
            clearable
            :placeholder="t('pages.maint.app.fields.uploadPathPlaceholder')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="20" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.maint.app.fields.deployPath')"
          prop="deployPath"
          :rules="formRules.deployPath"
        >
          <el-input
            v-model="newFormInline.deployPath"
            clearable
            :placeholder="t('pages.maint.app.fields.deployPathPlaceholder')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="20" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.maint.app.fields.backupPath')"
          prop="backupPath"
          :rules="formRules.backupPath"
        >
          <el-input
            v-model="newFormInline.backupPath"
            clearable
            :placeholder="t('pages.maint.app.fields.backupPathPlaceholder')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="20" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.maint.app.fields.startScript')"
          prop="startScript"
          :rules="formRules.startScript"
        >
          <el-input
            v-model="newFormInline.startScript"
            clearable
            :placeholder="t('pages.maint.app.fields.startScriptPlaceholder')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="20" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.maint.app.fields.deployScript')"
          prop="deployScript"
          :rules="formRules.deployScript"
        >
          <el-input
            v-model="newFormInline.deployScript"
            clearable
            :placeholder="t('pages.maint.app.fields.deployScriptPlaceholder')"
          />
        </ReFormItem>
      </re-col>
    </el-row>
  </el-form>
</template>
