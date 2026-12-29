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
    app: {},
    deploysList: [],
    appList: [],
    deployIds: [],
    appId: 0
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
          :label="t('pages.maint.deploy.fields.app')"
          prop="appId"
          :rules="formRules.appId"
        >
          <el-select
            v-model="newFormInline.appId"
            :placeholder="t('common.selectPlaceholder')"
            class="w-full"
            clearable
          >
            <el-option
              v-for="(item, index) in newFormInline.appList"
              :key="index"
              :value="item.id"
              :label="item.name"
            >
              {{ item.name }}
            </el-option>
          </el-select>
        </ReFormItem>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.maint.deploy.fields.server')"
          prop="deployIds"
          :rules="formRules.deployIds"
        >
          <el-select
            v-model="newFormInline.deployIds"
            :placeholder="t('common.selectPlaceholder')"
            class="w-full"
            clearable
            multiple
          >
            <el-option
              v-for="(item, index) in newFormInline.deploys"
              :key="index"
              :value="item.id"
              :label="item.name"
            >
              {{ item.name }}
            </el-option>
          </el-select>
        </ReFormItem>
      </re-col>
    </el-row>
  </el-form>
</template>
