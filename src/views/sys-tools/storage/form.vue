<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import ReCol from "@/components/ReCol";
import ReFormItem from "@/components/ReFormItem/src/index.vue";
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
  <el-form ref="ruleFormRef" :model="newFormInline" label-width="82px">
    <el-row :gutter="30">
      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.sysTools.storage.fields.name')"
          prop="name"
          :rules="formRules.name"
        >
          <el-input
            v-model="newFormInline.name"
            clearable
            :placeholder="t('pages.sysTools.storage.placeholders.name')"
          />
        </ReFormItem>
      </re-col>
    </el-row>
  </el-form>
</template>
