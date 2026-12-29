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
  <el-form ref="ruleFormRef" :model="newFormInline" label-width="82px">
    <el-row :gutter="30">
      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('common.name')"
          prop="name"
          :rules="formRules.name"
        >
          <el-input
            v-model="newFormInline.name"
            clearable
            :placeholder="t('pages.maint.database.fields.namePlaceholder')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.maint.database.fields.jdbcUrl')"
          prop="jdbcUrl"
          :rules="formRules.jdbcUrl"
        >
          <el-input
            v-model="newFormInline.jdbcUrl"
            clearable
            :placeholder="t('pages.maint.database.fields.jdbcUrlPlaceholder')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.maint.database.fields.userName')"
          prop="userName"
          :rules="formRules.userName"
        >
          <el-input
            v-model="newFormInline.userName"
            clearable
            :placeholder="t('pages.maint.database.fields.userNamePlaceholder')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.maint.database.fields.pwd')"
          prop="pwd"
          :rules="formRules.pwd"
        >
          <el-input
            v-model="newFormInline.pwd"
            clearable
            show-password
            type="password"
            :placeholder="t('pages.maint.database.fields.pwdPlaceholder')"
          />
        </ReFormItem>
      </re-col>
    </el-row>
  </el-form>
</template>
