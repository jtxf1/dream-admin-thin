<script setup lang="ts">
import { useI18n } from "vue-i18n";
import ReCol from "@/components/ReCol";
import ReFormItem from "@/components/ReFormItem/src/index.vue";
import { formRules } from "./utils/rule";
import { FormProps } from "./utils/types";
import { getPickerShortcuts } from "@/utils/date";
import { ReDatePicker } from "@/components/ReDatePicker";
import { useDialogForm } from "@/hooks/useDialogForm";
const { t } = useI18n();
const props = withDefaults(defineProps<FormProps>(), {
  formInline: () => ({
    bucketName: "",
    ownerName: "",
    ownerId: "",
    createBy: ""
  })
});

const { ruleFormRef, newFormInline, getRef } = useDialogForm(props);
defineExpose({ getRef });
</script>

<template>
  <el-form ref="ruleFormRef" :model="newFormInline" label-width="82px">
    <el-row :gutter="30">
      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.sysTools.cos.fields.bucketName')"
          prop="bucketName"
          :rules="formRules.bucketName"
        >
          <el-input
            v-model="newFormInline.bucketName"
            clearable
            :placeholder="t('pages.sysTools.cos.placeholders.bucketName')"
          />
        </ReFormItem>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.sysTools.cos.fields.ownerName')"
          prop="ownerName"
        >
          <el-input
            v-model="newFormInline.ownerName"
            clearable
            :placeholder="t('pages.sysTools.cos.placeholders.ownerName')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.sysTools.cos.fields.ownerId')"
          prop="ownerId"
        >
          <el-input
            v-model="newFormInline.ownerId"
            clearable
            :placeholder="t('pages.sysTools.cos.placeholders.ownerId')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.sysTools.cos.fields.createBy')"
          prop="createBy"
        >
          <el-radio-group v-model="newFormInline.createBy">
            <el-radio value="true" size="large">{{ t("common.yes") }}</el-radio>
            <el-radio value="false" size="large">{{ t("common.no") }}</el-radio>
          </el-radio-group>
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('common.createTime')" prop="createTime">
          <ReDatePicker
            v-model="newFormInline.createTime"
            type="date"
            width="160px"
            :placeholder="t('pages.sysTools.cos.placeholders.createTime')"
            :shortcuts="getPickerShortcuts()"
            :popper-options="{
              placement: 'bottom-start'
            }"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.sysTools.cos.fields.updateBy')"
          prop="updateBy"
        >
          <el-input
            v-model="newFormInline.updateBy"
            clearable
            :placeholder="t('pages.sysTools.cos.placeholders.updateBy')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('common.updateTime')" prop="updateTime">
          <ReDatePicker
            v-model="newFormInline.updateTime"
            type="date"
            width="160px"
            :placeholder="t('pages.sysTools.cos.placeholders.updateTime')"
            :shortcuts="getPickerShortcuts()"
            :popper-options="{
              placement: 'bottom-start'
            }"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.sysTools.cos.fields.deleted')"
          prop="deleted"
        >
          <el-input
            v-model="newFormInline.deleted"
            clearable
            :placeholder="t('pages.sysTools.cos.placeholders.deleted')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.sysTools.cos.fields.version')"
          prop="version"
        >
          <el-input
            v-model="newFormInline.version"
            clearable
            :placeholder="t('pages.sysTools.cos.placeholders.version')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.sysTools.cos.fields.creationDate')"
          prop="creationDate"
        >
          <ReDatePicker
            v-model="newFormInline.creationDate"
            type="date"
            width="160px"
            :placeholder="t('pages.sysTools.cos.placeholders.creationDate')"
            :shortcuts="getPickerShortcuts()"
            :popper-options="{
              placement: 'bottom-start'
            }"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.sysTools.cos.fields.location')"
          prop="location"
        >
          <el-input
            v-model="newFormInline.location"
            clearable
            :placeholder="t('pages.sysTools.cos.placeholders.location')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item
          :label="t('pages.sysTools.cos.fields.bucketType')"
          prop="bucketType"
        >
          <el-input
            v-model="newFormInline.bucketType"
            clearable
            :placeholder="t('pages.sysTools.cos.placeholders.bucketType')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('pages.sysTools.cos.fields.type')" prop="type">
          <el-input
            v-model="newFormInline.type"
            clearable
            :placeholder="t('pages.sysTools.cos.placeholders.type')"
          />
        </el-form-item>
      </re-col>
    </el-row>
  </el-form>
</template>
