<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import ReCol from "@/components/ReCol";
import ReFormItem from "@/components/ReFormItem/src/index.vue";
import { formRules } from "../utils/rule";
import { FormProps } from "../utils/types";
import { usePublicHooks } from "@/utils/theme";

const { t } = useI18n();
const props = withDefaults(defineProps<FormProps>(), {
  formInline: () => ({
    title: "add",
    higherDeptOptions: [],
    id: null,
    parentId: 0,
    nickName: "",
    username: "",
    password: "",
    phone: "",
    email: "",
    gender: "男",
    enabled: false,
    remark: "",
    roleOptionsId: [],
    roleOptions: [],
    jobOptionsId: [],
    jobOptions: []
  })
});

const sexOptions = computed(() => [
  {
    value: "男",
    label: t("common.male")
  },
  {
    value: "女",
    label: t("common.female")
  }
]);
const ruleFormRef = ref();
const { switchStyle } = usePublicHooks();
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
          :label="t('pages.system.user.fields.nickName')"
          prop="nickName"
          :rules="formRules.nickName"
        >
          <el-input
            v-model="newFormInline.nickName"
            clearable
            :placeholder="t('pages.system.user.placeholders.nickName')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.system.user.fields.username')"
          prop="username"
          :rules="formRules.username"
        >
          <el-input
            v-model="newFormInline.username"
            clearable
            :placeholder="t('pages.system.user.placeholders.username')"
          />
        </ReFormItem>
      </re-col>

      <re-col
        v-if="newFormInline.title === 'add'"
        :value="12"
        :xs="24"
        :sm="24"
      >
        <ReFormItem
          :label="t('pages.system.user.fields.password')"
          prop="password"
          :rules="formRules.password"
        >
          <el-input
            v-model="newFormInline.password"
            clearable
            :placeholder="t('pages.system.user.placeholders.password')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.system.user.fields.phoneLabel')"
          prop="phone"
          :rules="formRules.phone"
        >
          <el-input
            v-model="newFormInline.phone"
            clearable
            :placeholder="t('pages.system.user.placeholders.phone')"
          />
        </ReFormItem>
      </re-col>

      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.system.user.fields.email')"
          prop="email"
          :rules="formRules.email"
        >
          <el-input
            v-model="newFormInline.email"
            clearable
            :placeholder="t('pages.system.user.placeholders.email')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('pages.system.user.fields.userGender')">
          <el-radio-group v-model="newFormInline.gender">
            <el-radio
              v-for="(item, index) in sexOptions"
              :key="index"
              :label="item.value"
              :value="item.value"
              border
            >
              {{ item.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>
      </re-col>

      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.system.user.fields.belongDept')"
          prop="parentId"
          :rules="formRules.parentId"
        >
          <el-cascader
            v-model="newFormInline.parentId"
            class="w-full"
            :options="newFormInline.higherDeptOptions"
            :props="{
              value: 'id',
              label: 'name',
              emitPath: false,
              checkStrictly: true
            }"
            clearable
            filterable
            :placeholder="t('pages.system.user.placeholders.dept')"
          >
            <template #default="{ node, data }">
              <span>{{ data.name }}</span>
              <span v-if="!node.isLeaf"> ({{ data.children.length }}) </span>
            </template>
          </el-cascader>
        </ReFormItem>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('pages.system.user.fields.userStatus')">
          <el-switch
            v-model="newFormInline.enabled"
            inline-prompt
            :active-value="true"
            :inactive-value="false"
            :active-text="t('common.active')"
            :inactive-text="t('common.locked')"
            :style="switchStyle"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.system.user.fields.role')"
          prop="roleOptionsId"
          :rules="formRules.roleOptionsId"
        >
          <el-select
            v-model="newFormInline.roleOptionsId"
            :placeholder="t('common.selectPlaceholder')"
            class="w-full"
            clearable
            multiple
          >
            <el-option
              v-for="(item, index) in newFormInline.roleOptions"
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
          :label="t('pages.system.user.fields.job')"
          prop="jobOptionsId"
          :rules="formRules.jobOptionsId"
        >
          <el-select
            v-model="newFormInline.jobOptionsId"
            :placeholder="t('common.selectPlaceholder')"
            class="w-full"
            clearable
            multiple
          >
            <el-option
              v-for="(item, index) in newFormInline.jobOptions"
              :key="index"
              :value="item.id"
              :label="item.name"
            >
              {{ item.name }}
            </el-option>
          </el-select>
        </ReFormItem>
      </re-col>
      <re-col>
        <el-form-item :label="t('common.remark')">
          <el-input
            v-model="newFormInline.remark"
            :placeholder="t('pages.system.user.placeholders.remark')"
            type="textarea"
          />
        </el-form-item>
      </re-col>
    </el-row>
  </el-form>
</template>
