<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import ReCol from "@/components/ReCol";
import { formRules } from "./utils/rule";
import { FormProps } from "./utils/types";

const { t } = useI18n();
const props = withDefaults(defineProps<FormProps>(), {
  formInline: () => ({
    id: 0,
    beanName: "",
    cronExpression: "",
    isPause: false,
    jobName: "",
    methodName: "",
    params: "",
    description: "",
    personInCharge: "",
    email: "",
    subTask: "",
    pauseAfterFailure: false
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
  <el-form
    ref="ruleFormRef"
    :model="newFormInline"
    :rules="formRules"
    label-width="82px"
  >
    <el-row :gutter="30">
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.system.jobs.fields.jobName')"
          prop="jobName"
        >
          <el-input
            v-model="newFormInline.jobName"
            clearable
            :placeholder="t('pages.system.jobs.placeholders.jobName')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.system.jobs.fields.description')"
          prop="description"
        >
          <el-input
            v-model="newFormInline.description"
            clearable
            :placeholder="t('pages.system.jobs.placeholders.description')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item label="Bean" prop="beanName">
          <el-input
            v-model="newFormInline.beanName"
            clearable
            :placeholder="t('pages.system.jobs.placeholders.beanName')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.system.jobs.fields.methodName')"
          prop="methodName"
        >
          <el-input
            v-model="newFormInline.methodName"
            clearable
            :placeholder="t('pages.system.jobs.placeholders.methodName')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item label="cron" prop="cronExpression">
          <el-input
            v-model="newFormInline.cronExpression"
            clearable
            :placeholder="t('pages.system.jobs.placeholders.cronExpression')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.system.jobs.fields.subTask')"
          prop="subTask"
        >
          <el-input
            v-model="newFormInline.subTask"
            clearable
            :placeholder="t('pages.system.jobs.placeholders.subTask')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.system.jobs.fields.personInCharge')"
          prop="personInCharge"
        >
          <el-input
            v-model="newFormInline.personInCharge"
            clearable
            :placeholder="t('pages.system.jobs.placeholders.personInCharge')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('pages.system.jobs.fields.email')" prop="email">
          <el-input
            v-model="newFormInline.email"
            clearable
            :placeholder="t('pages.system.jobs.placeholders.email')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.system.jobs.fields.pauseAfterFailure')"
          prop="pauseAfterFailure"
        >
          <el-radio-group v-model="newFormInline.pauseAfterFailure">
            <el-radio-button :label="t('common.yes')" :value="false" />
            <el-radio-button :label="t('common.no')" :value="true" />
          </el-radio-group>
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('common.status')"
          ><el-radio-group v-model="newFormInline.isPause">
            <el-radio-button :label="t('common.yes')" :value="false" />
            <el-radio-button :label="t('common.no')" :value="true" />
          </el-radio-group>
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.system.jobs.fields.params')"
          prop="params"
        >
          <el-input
            v-model="newFormInline.params"
            clearable
            :placeholder="t('pages.system.jobs.placeholders.params')"
          />
        </el-form-item>
      </re-col>
    </el-row>
  </el-form>
</template>
