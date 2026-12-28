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
    storageId: 0,
    realName: "",
    name: "",
    suffix: "",
    path: "",
    type: "",
    size: ""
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
          :label="t('pages.sysTools.storage.fields.name')"
          prop="name"
        >
          <el-input
            v-model="newFormInline.name"
            clearable
            :placeholder="t('pages.sysTools.storage.placeholders.name')"
          />
        </el-form-item>
      </re-col>
    </el-row>
  </el-form>
</template>
