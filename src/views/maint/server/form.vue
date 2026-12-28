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
  <el-form
    ref="ruleFormRef"
    :model="newFormInline"
    :rules="formRules"
    label-width="82px"
  >
    <el-row :gutter="20">
      <re-col :value="20" :xs="24" :sm="24">
        <el-form-item :label="t('common.name')" prop="name">
          <el-input
            v-model="newFormInline.name"
            clearable
            :placeholder="t('pages.maint.server.fields.namePlaceholder')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="20" :xs="24" :sm="24">
        <el-form-item :label="t('pages.maint.server.fields.ip')" prop="ip">
          <el-input
            v-model="newFormInline.ip"
            clearable
            :placeholder="t('pages.maint.server.fields.ipPlaceholder')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="20" :xs="24" :sm="24">
        <el-form-item :label="t('pages.maint.server.fields.port')" prop="port">
          <el-input-number
            v-model="newFormInline.port"
            :min="0"
            :max="65535"
            clearable
            :placeholder="t('pages.maint.server.fields.portPlaceholder')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="20" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.maint.server.fields.account')"
          prop="account"
        >
          <el-input
            v-model="newFormInline.account"
            clearable
            :placeholder="t('pages.maint.server.fields.accountPlaceholder')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="20">
        <el-form-item
          :label="t('pages.maint.server.fields.password')"
          prop="password"
        >
          <el-input
            v-model="newFormInline.password"
            clearable
            show-password
            type="password"
            :placeholder="t('pages.maint.server.fields.passwordPlaceholder')"
          />
        </el-form-item>
      </re-col>
    </el-row>
  </el-form>
</template>
