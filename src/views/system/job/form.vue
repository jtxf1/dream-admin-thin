<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import ReCol from "@/components/ReCol";
import ReFormItem from "@/components/ReFormItem/src/index.vue";
import { formRules } from "./utils/rule";
import { FormProps } from "./utils/types";
import { usePublicHooks } from "@/utils/theme";

const { t } = useI18n();

const props = withDefaults(defineProps<FormProps>(), {
  formInline: () => ({
    jobSort: 0,
    id: 0,
    deptSort: 0,
    enabled: false,
    name: "",
    principal: "",
    phone: "",
    email: "",
    version: 0,
    sort: 0,
    remark: "",
    dictsDetails: []
  })
});

const ruleFormRef = ref();
const { switchStyle } = usePublicHooks();
const newFormInline = ref(props.formInline);

function getRef() {
  return ruleFormRef.value;
}
defineExpose({ getRef });
</script>

<template>
  <el-form ref="ruleFormRef" :model="newFormInline" label-width="82px">
    <el-row :gutter="30">
      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.system.job.fields.name')"
          prop="name"
          :rules="formRules.name"
        >
          <el-input
            v-model="newFormInline.name"
            clearable
            :placeholder="t('pages.system.job.placeholders.name')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('common.sort')"
          prop="jobSort"
          :rules="formRules.jobSort"
        >
          <el-input-number
            v-model="newFormInline.jobSort"
            :min="0"
            :max="9999"
            controls-position="right"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('pages.system.job.fields.status')">
          <el-switch
            v-model="newFormInline.enabled"
            inline-prompt
            :active-value="newFormInline.dictsDetails[0].value === 'true'"
            :inactive-value="newFormInline.dictsDetails[1].value === 'true'"
            :active-text="newFormInline.dictsDetails[0].label"
            :inactive-text="newFormInline.dictsDetails[1].label"
            :style="switchStyle"
          />
        </el-form-item>
      </re-col>
    </el-row>
  </el-form>
</template>
