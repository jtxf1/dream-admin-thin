<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import ReCol from "@/components/ReCol";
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
  <el-form
    ref="ruleFormRef"
    :model="newFormInline"
    :rules="formRules"
    label-width="82px"
  >
    <el-row :gutter="30">
      <re-col :value="20" :xs="24" :sm="24">
        <el-form-item :label="t('pages.maint.deploy.fields.app')" prop="appId">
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
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.maint.deploy.fields.server')"
          prop="deployIds"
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
        </el-form-item>
      </re-col>
    </el-row>
  </el-form>
</template>
