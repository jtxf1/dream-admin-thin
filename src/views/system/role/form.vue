<script setup lang="ts">
import { ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import ReFormItem from "@/components/ReFormItem/src/index.vue";
import { formRules } from "./utils/rule";
import { FormProps } from "./utils/types";
import { handleTree } from "@/utils/tree";

const { t } = useI18n();

const props = withDefaults(defineProps<FormProps>(), {
  formInline: () => ({
    id: 0,
    name: "",
    description: "",
    dataScope: "全部",
    level: 0,
    depts: [],
    deptIds: []
  })
});
const ruleFormRef = ref();
const newFormInline = ref(props.formInline);
const depts = ref(handleTree(newFormInline.value.depts, "id", "pid"));
const props1 = {
  multiple: true,
  value: "id",
  label: "name",
  checkStrictly: true
};

// 监听props.formInline的变化，更新newFormInline
watch(
  () => props.formInline,
  newValue => {
    newFormInline.value = { ...newValue };
  },
  { deep: true }
);

function getRef() {
  return ruleFormRef.value;
}

defineExpose({ getRef, newFormInline });
</script>

<template>
  <el-form ref="ruleFormRef" :model="newFormInline" label-width="82px">
    <el-row>
      <el-col>
        <ReFormItem
          :label="t('pages.system.role.fields.name')"
          prop="name"
          :rules="formRules.name"
        >
          <el-input
            v-model="newFormInline.name"
            clearable
            :placeholder="t('pages.system.role.placeholders.name')"
          />
        </ReFormItem>
      </el-col>
      <el-col :span="12">
        <el-form-item :label="t('pages.system.role.fields.level')" prop="level">
          <el-input-number
            v-model="newFormInline.level"
            clearable
            :min="0"
            :placeholder="t('pages.system.role.placeholders.level')"
          />
        </el-form-item>
      </el-col>
      <el-col :span="12">
        <el-form-item
          :label="t('pages.system.role.fields.dataScope')"
          prop="dataScope"
        >
          <el-select
            v-model="newFormInline.dataScope"
            filterable
            :placeholder="t('pages.system.role.placeholders.dataScope')"
          >
            <el-option
              key="全部"
              value="全部"
              :label="t('pages.system.role.options.all')"
              default
            />
            <el-option
              key="本级"
              value="本级"
              :label="t('pages.system.role.options.currentLevel')"
            />
            <el-option
              key="自定义"
              value="自定义"
              :label="t('pages.system.role.options.custom')"
            />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col v-show="newFormInline.dataScope === '自定义'">
        <el-form-item
          :label="t('pages.system.role.fields.dataPermission')"
          prop="deptIds"
        >
          <el-cascader
            v-model="newFormInline.deptIds"
            :placeholder="t('pages.system.role.placeholders.dept')"
            clearable
            filterable
            :props="props1"
            :show-all-levels="false"
            :options="depts"
          >
            <template #default="{ node, data }">
              <span>{{ data.name }}</span>
              <span v-if="!node.isLeaf && data.children?.length > 0">
                ({{ data.children?.length }})
              </span>
            </template>
          </el-cascader>
        </el-form-item>
      </el-col>
      <el-col>
        <el-form-item :label="t('common.remark')">
          <el-input
            v-model="newFormInline.description"
            :placeholder="t('pages.system.role.placeholders.remark')"
            type="textarea"
          />
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>
