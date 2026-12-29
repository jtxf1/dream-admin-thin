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
    account: "",
    ip: "",
    name: "",
    password: "",
    port: 0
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
    <el-row :gutter="20">
      <re-col :value="20" :xs="24" :sm="24">
        <ReFormItem
          :label="t('common.name')"
          prop="name"
          :rules="formRules.name"
        >
          <el-input
            v-model="newFormInline.name"
            clearable
            :placeholder="t('pages.maint.server.fields.namePlaceholder')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="20" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.maint.server.fields.ip')"
          prop="ip"
          :rules="formRules.ip"
        >
          <el-input
            v-model="newFormInline.ip"
            clearable
            :placeholder="t('pages.maint.server.fields.ipPlaceholder')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="20" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.maint.server.fields.port')"
          prop="port"
          :rules="formRules.port"
        >
          <el-input-number
            v-model="newFormInline.port"
            :min="0"
            :max="65535"
            clearable
            :placeholder="t('pages.maint.server.fields.portPlaceholder')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="20" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.maint.server.fields.account')"
          prop="account"
          :rules="formRules.account"
        >
          <el-input
            v-model="newFormInline.account"
            clearable
            :placeholder="t('pages.maint.server.fields.accountPlaceholder')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="20">
        <ReFormItem
          :label="t('pages.maint.server.fields.password')"
          prop="password"
          :rules="formRules.password"
        >
          <el-input
            v-model="newFormInline.password"
            clearable
            show-password
            type="password"
            :placeholder="t('pages.maint.server.fields.passwordPlaceholder')"
          />
        </ReFormItem>
      </re-col>
    </el-row>
  </el-form>
</template>
