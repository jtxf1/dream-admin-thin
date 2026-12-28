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
    name: "",
    jdbcUrl: "",
    userName: "",
    pwd: ""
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
        <el-form-item :label="t('common.name')" prop="name">
          <el-input
            v-model="newFormInline.name"
            clearable
            :placeholder="t('pages.maint.database.fields.namePlaceholder')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.maint.database.fields.jdbcUrl')"
          prop="jdbcUrl"
        >
          <el-input
            v-model="newFormInline.jdbcUrl"
            clearable
            :placeholder="t('pages.maint.database.fields.jdbcUrlPlaceholder')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.maint.database.fields.userName')"
          prop="userName"
        >
          <el-input
            v-model="newFormInline.userName"
            clearable
            :placeholder="t('pages.maint.database.fields.userNamePlaceholder')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('pages.maint.database.fields.pwd')" prop="pwd">
          <el-input
            v-model="newFormInline.pwd"
            clearable
            show-password
            type="password"
            :placeholder="t('pages.maint.database.fields.pwdPlaceholder')"
        /></el-form-item>
      </re-col>
    </el-row>
  </el-form>
</template>
