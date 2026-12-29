<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import ReCol from "@/components/ReCol";
import ReFormItem from "@/components/ReFormItem/src/index.vue";
import { formRules1 } from "./utils/rule";
import { FormDictDetail } from "./utils/types";

const { t } = useI18n();
const props = withDefaults(defineProps<FormDictDetail>(), {
  formInline: () => ({
    id: 0,
    description: ""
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
      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.system.dict.fields.label')"
          prop="label"
          :rules="formRules1.label"
        >
          <el-input
            v-model="newFormInline.label"
            clearable
            :placeholder="t('pages.system.dict.placeholders.label')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.system.dict.fields.value')"
          prop="value"
          :rules="formRules1.value"
        >
          <el-input
            v-model="newFormInline.value"
            clearable
            :placeholder="t('pages.system.dict.placeholders.value')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem :label="t('common.description')" prop="description">
          <el-input
            v-model="newFormInline.description"
            clearable
            :placeholder="t('pages.system.dict.placeholders.detailDescription')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('common.sort')"
          prop="dictSort"
          :rules="formRules1.dictSort"
        >
          <el-input-number
            v-model="newFormInline.dictSort"
            :min="0"
            :max="9999"
            controls-position="right"
          />
        </ReFormItem>
      </re-col>
    </el-row>
  </el-form>
</template>
