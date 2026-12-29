<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import ReCol from "@/components/ReCol";
import ReFormItem from "@/components/ReFormItem/src/index.vue";
import { formRules } from "./utils/rule";
import { FormProps } from "./utils/types";
import { usePublicHooks } from "@/utils/theme";

const { t } = useI18n();

const props = withDefaults(defineProps<FormProps>(), {
  formInline: () => ({
    higherDeptOptions: [],
    higherDeptOptions2: {},
    deptCascader: [],
    parentId: 0,
    id: 0,
    pid: 0,
    deptSort: 0,
    enabled: false,
    name: "",
    principal: "",
    phone: "",
    email: "",
    sort: 0,
    remark: ""
  })
});

const ruleFormRef = ref();
const { switchStyle } = usePublicHooks();
const newFormInline = ref(props.formInline);

function getRef() {
  return ruleFormRef.value;
}
onMounted(() => {
  // 在这里编写页面加载后要执行的代码
});
defineExpose({ getRef });
</script>

<template>
  <el-form ref="ruleFormRef" :model="newFormInline" label-width="82px">
    <el-row :gutter="30">
      <re-col>
        <el-form-item :label="t('pages.system.dept.fields.higherDept')">
          <el-cascader
            v-model="newFormInline.pid"
            class="w-full"
            :props="{ checkStrictly: true }"
            :show-all-levels="false"
            :options="newFormInline.deptCascader"
            clearable
            filterable
            :placeholder="t('pages.system.dept.placeholders.higherDept')"
          >
            <template #default="{ node, data }">
              <span>{{ data.label }}</span>
              <span v-if="!node.isLeaf"> ({{ data.subCount }}) </span>
            </template>
          </el-cascader>
        </el-form-item>
      </re-col>

      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.system.dept.fields.name')"
          prop="name"
          :rules="formRules.name"
        >
          <el-input
            v-model="newFormInline.name"
            clearable
            :placeholder="t('pages.system.dept.placeholders.name')"
          />
        </ReFormItem>
      </re-col>

      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('common.sort')">
          <el-input-number
            v-model="newFormInline.deptSort"
            :min="0"
            :max="9999"
            controls-position="right"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('pages.system.dept.fields.status')">
          <el-switch
            v-model="newFormInline.enabled"
            inline-prompt
            :active-value="true"
            :inactive-value="false"
            :active-text="t('common.enable')"
            :inactive-text="t('common.disable')"
            :style="switchStyle"
          />
        </el-form-item>
      </re-col>
    </el-row>
  </el-form>
</template>
