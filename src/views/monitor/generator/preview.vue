<script setup lang="ts">
import { useGenerator, useDetail } from "./hook";
import {
  getColumns,
  generateConfig,
  pugGenerateConfig,
  generate
} from "@/api/generator/generator";
import { onMounted, ref, reactive } from "vue";
import { useI18n } from "vue-i18n";
import { PureTableBar } from "@/components/RePureTableBar";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import ReCol from "@/components/ReCol";
import { FormItemProps } from "./types";
import { formRules } from "./rule";
import { message } from "@/utils/message";

import Empty from "../empty.svg?component";
import Refresh from "~icons/ep/refresh";
import Select from "~icons/ep/select";
import Finished from "~icons/ep/finished";

defineOptions({
  name: "TabQueryPreview"
});

const { t } = useI18n();
const tableRef = ref();
const ruleFormRef = ref();
const { initToDetail, getParameter } = useDetail();
const props = reactive<FormItemProps>({
  author: "",
  pack: "",
  moduleName: "",
  path: "",
  apiAlias: getParameter.apiName,
  apiPath: "",
  prefix: "",
  cover: false,
  apiCover: true,
  webCover: true
});

initToDetail();
const { columns1, dataList1, syncCode, saveCode } = useGenerator();

function getRef() {
  return ruleFormRef.value;
}
async function onSearch() {
  await getColumns(getParameter.id).then(data => {
    dataList1.value = data.data;
  });
  generateConfig<FormItemProps>(getParameter.id).then(data => {
    if (data?.data?.id === 0) {
      data.data.id = null;
    }
    Object.assign(props, data.data);
  });
}

async function putConfig() {
  await pugGenerateConfig(props).then(data => {
    message(t("common.messages.saveSuccess"), {
      type: "success"
    });
    generateConfig<FormItemProps>(getParameter.id).then(data => {
      Object.assign(props, data.data);
    });
  });
}

async function generateCode() {
  await getColumns(getParameter.id).then(data => {
    generate(getParameter.id).then(data => {
      message(t("pages.monitor.generator.messages.saveAndGenerateSuccess"), {
        type: "success"
      });
    });
  });
}
onMounted(() => {
  onSearch();
});
defineExpose({ getRef });
</script>

<template>
  <el-row :gutter="15">
    <el-col style="margin-bottom: 10px">
      <PureTableBar
        :title="
          t('pages.monitor.generator.preview.fieldConfigTitle', {
            id: getParameter.id
          })
        "
        :columns="columns1"
        :tableRef="tableRef?.getTableRef()"
        :loadingBool="true"
      >
        <template #buttons>
          <el-button
            type="info"
            size="default"
            :icon="useRenderIcon(Refresh)"
            @click="syncCode([getParameter.id.toString()])"
          >
            {{ t("pages.monitor.generator.actions.sync") }}
          </el-button>
          <el-button
            type="primary"
            size="default"
            :icon="useRenderIcon(Select)"
            @click="saveCode"
          >
            {{ t("common.save") }}
          </el-button>
          <el-button
            type="warning"
            size="default"
            :icon="useRenderIcon(Finished)"
            @click="generateCode"
          >
            {{ t("pages.monitor.generator.actions.saveAndGenerate") }}
          </el-button>
        </template>
        <template v-slot="{ dynamicColumns }">
          <pure-table
            ref="tableRef"
            adaptive
            stripe
            :adaptiveConfig="{ offsetBottom: 32 }"
            align-whole="center"
            showOverflowTooltip
            :tooltip-options="{
              placement: 'top',
              showAfter: 0,
              popperClass: 'table-cell-tooltip'
            }"
            table-layout="auto"
            :default-expand-all="false"
            :selectOnIndeterminate="false"
            :flexible="false"
            :columns="dynamicColumns"
            :data="dataList1"
            :header-cell-style="{
              background: 'var(--el-fill-color-light)',
              color: 'var(--el-text-color-primary)'
            }"
            maxHeight="600px"
          >
            <template #empty>
              <Empty fill="var(--el-svg-monochrome-grey)" class="m-auto" />
            </template>
          </pure-table>
        </template>
      </PureTableBar>
    </el-col>
    <el-col>
      <el-card>
        <template #header>
          <el-row :gutter="24">
            <el-col :span="2">{{
              t("pages.monitor.generator.preview.generateConfig")
            }}</el-col>
            <el-col :span="2" :offset="20">
              <el-button
                type="primary"
                :icon="useRenderIcon(Select)"
                @click="putConfig"
              >
                {{ t("common.save") }}
              </el-button></el-col
            >
          </el-row>
        </template>
        <p>
          <el-form
            ref="ruleFormRef"
            label-width="82px"
            :model="props"
            :rules="formRules"
          >
            <el-row :gutter="22">
              <re-col :value="10" :xs="20" :sm="20">
                <el-form-item
                  :label="t('pages.monitor.generator.fields.author')"
                  prop="author"
                >
                  <el-input
                    v-model="props.author"
                    clearable
                    :placeholder="
                      t('pages.monitor.generator.preview.authorPlaceholder')
                    "
                  />
                </el-form-item>
              </re-col>
              <re-col :value="10" :xs="14" :sm="14" class="spenFone">
                {{ t("pages.monitor.generator.preview.authorTip") }}
              </re-col>
              <re-col :value="10" :xs="20" :sm="20">
                <el-form-item
                  :label="t('pages.monitor.generator.fields.moduleName')"
                  prop="moduleName"
                >
                  <el-input
                    v-model="props.moduleName"
                    clearable
                    :placeholder="
                      t('pages.monitor.generator.preview.moduleNamePlaceholder')
                    "
                  />
                </el-form-item>
              </re-col>
              <re-col :value="10" :xs="14" :sm="14" class="spenFone">
                {{ t("pages.monitor.generator.preview.moduleNameTip") }}
              </re-col>
              <re-col :value="10" :xs="20" :sm="20">
                <el-form-item
                  :label="t('pages.monitor.generator.fields.pack')"
                  prop="pack"
                >
                  <el-input
                    v-model="props.pack"
                    clearable
                    :placeholder="
                      t('pages.monitor.generator.preview.packPlaceholder')
                    "
                  />
                </el-form-item>
              </re-col>
              <re-col :value="10" :xs="14" :sm="14" class="spenFone">
                {{ t("pages.monitor.generator.preview.packTip") }}
              </re-col>
              <re-col :value="10" :xs="20" :sm="20">
                <el-form-item
                  :label="t('pages.monitor.generator.fields.apiAlias')"
                  prop="apiAlias"
                >
                  <el-input
                    v-model="props.apiAlias"
                    clearable
                    :placeholder="
                      t('pages.monitor.generator.preview.apiAliasPlaceholder')
                    "
                  />
                </el-form-item>
              </re-col>
              <re-col :value="10" :xs="14" :sm="14" class="spenFone">
                {{ t("pages.monitor.generator.preview.apiAliasTip") }}
              </re-col>
              <re-col :value="10" :xs="20" :sm="20">
                <el-form-item
                  :label="t('pages.monitor.generator.fields.path')"
                  prop="path"
                >
                  <el-input
                    v-model="props.path"
                    clearable
                    :placeholder="
                      t('pages.monitor.generator.preview.pathPlaceholder')
                    "
                  />
                </el-form-item>
              </re-col>
              <re-col :value="10" :xs="14" :sm="14" class="spenFone">
                {{ t("pages.monitor.generator.preview.pathTip") }}
              </re-col>
              <re-col :value="10" :xs="20" :sm="20">
                <el-form-item
                  :label="t('pages.monitor.generator.fields.apiPath')"
                  prop="apiPath"
                >
                  <el-input
                    v-model="props.apiPath"
                    clearable
                    :placeholder="
                      t('pages.monitor.generator.preview.apiPathPlaceholder')
                    "
                  />
                </el-form-item>
              </re-col>
              <re-col :value="10" :xs="14" :sm="14" class="spenFone">
                {{ t("pages.monitor.generator.preview.apiPathTip") }}
              </re-col>
              <re-col :value="10" :xs="20" :sm="20">
                <el-form-item
                  :label="t('pages.monitor.generator.fields.prefix')"
                  prop="prefix"
                >
                  <el-input
                    v-model="props.prefix"
                    clearable
                    :placeholder="
                      t('pages.monitor.generator.preview.prefixPlaceholder')
                    "
                  />
                </el-form-item>
              </re-col>
              <re-col :value="10" :xs="14" :sm="14" class="spenFone">
                {{ t("pages.monitor.generator.preview.prefixTip") }}
              </re-col>
              <re-col :value="10" :xs="20" :sm="20">
                <el-form-item
                  :label="t('pages.monitor.generator.fields.cover')"
                  prop="cover"
                >
                  <el-radio-group
                    v-model="props.cover"
                    size="small"
                    style="width: 40%"
                  >
                    <el-radio-button :label="t('common.yes')" value="true" />
                    <el-radio-button :label="t('common.no')" value="false" />
                  </el-radio-group>
                </el-form-item>
              </re-col>
              <re-col :value="10" :xs="14" :sm="14" class="spenFone">
                {{ t("pages.monitor.generator.preview.coverTip") }}
              </re-col>
              <re-col :value="10" :xs="20" :sm="20">
                <el-form-item
                  :label="t('pages.monitor.generator.fields.webCover')"
                  prop="webCover"
                >
                  <el-radio-group
                    v-model="props.webCover"
                    size="small"
                    style="width: 40%"
                  >
                    <el-radio-button :label="t('common.yes')" :value="true" />
                    <el-radio-button :label="t('common.no')" :value="false" />
                  </el-radio-group>
                </el-form-item>
              </re-col>
              <re-col :value="10" :xs="14" :sm="14" class="spenFone">
                {{ t("pages.monitor.generator.preview.coverTip") }}
              </re-col>
              <re-col :value="10" :xs="20" :sm="20">
                <el-form-item
                  :label="t('pages.monitor.generator.fields.apiCover')"
                  prop="apiCover"
                >
                  <el-radio-group
                    v-model="props.apiCover"
                    size="small"
                    style="width: 40%"
                  >
                    <el-radio-button :label="t('common.yes')" :value="true" />
                    <el-radio-button :label="t('common.no')" :value="false" />
                  </el-radio-group>
                </el-form-item>
              </re-col>
              <re-col :value="10" :xs="14" :sm="14" class="spenFone">
                {{ t("pages.monitor.generator.preview.coverTip") }}
              </re-col>
            </el-row>
          </el-form>
        </p>
      </el-card>
    </el-col>
  </el-row>
</template>

<style scoped>
:deep(.el-table__inner-wrapper::before) {
  height: 0;
}

.spenFone {
  margin-left: 10px;
  color: var(--el-text-color-secondary);
}
</style>
