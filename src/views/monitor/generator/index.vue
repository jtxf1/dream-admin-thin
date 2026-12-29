<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useTableActionHandlers } from "@/hooks/useTableActionHandlers";
import { useGenerator, useDetail } from "./hook";
import { ReCrudTablePage } from "@/components/ReCrudTablePage";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { BatchAction } from "@/components/ReBatchActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";

defineOptions({
  name: "Generator"
});

const { t } = useI18n();
const { toDetail } = useDetail();
const {
  formQuery,
  loading,
  columns,
  dataList,
  pagination,
  changeList,
  onSearch,
  resetForm,
  generateCode,
  handleSizeChange,
  handleCurrentChange,
  handleSelectionChange,
  downloadCode,
  syncCode
} = useGenerator();

const searchFields = computed<SearchFormField[]>(() => [
  {
    label: t("pages.monitor.generator.fields.tableName"),
    prop: "name",
    type: "input",
    placeholder: t("pages.monitor.generator.search.tableNamePlaceholder"),
    clearable: true,
    width: "180px"
  }
]);

const batchActions = computed<BatchAction[]>(() => [
  {
    label: t("pages.monitor.generator.actions.sync"),
    type: "success",
    icon: "ep:refresh",
    action: "sync",
    disabled: count => count <= 0
  }
]);

const { handleAction: handleBatchAction } = useTableActionHandlers({
  sync: () => syncCode(null)
});

const rowOperations = computed<TableOperation[]>(() => [
  {
    label: t("pages.monitor.generator.actions.preview"),
    type: "primary",
    action: "preview",
    disabled: row => !row.previewType
  },
  {
    label: t("pages.monitor.generator.actions.download"),
    type: "primary",
    action: "download"
  },
  {
    label: t("pages.monitor.generator.actions.config"),
    type: "primary",
    action: "config"
  },
  {
    label: t("pages.monitor.generator.actions.generate"),
    type: "primary",
    action: "generate",
    disabled: row => !row.previewType
  }
]);

const { handleAction: handleRowOperation } = useTableActionHandlers<any>({
  preview: row =>
    toDetail({
      id: row.tableName,
      name: "TabQueryDetail",
      path: "queryDetail",
      title: t("pages.monitor.generator.actions.preview"),
      apiName: row.remark
    }),
  download: row => downloadCode(row.tableName),
  config: row =>
    toDetail({
      id: row.tableName,
      name: "TabQueryPreview",
      path: "preview",
      title: t("pages.monitor.generator.actions.config"),
      apiName: row.remark
    }),
  generate: row => generateCode(row.tableName)
});
</script>

<template>
  <ReCrudTablePage
    :title="t('pages.monitor.generator.title')"
    :search-fields="searchFields"
    :search-model="formQuery"
    :loading="loading"
    :columns="columns"
    :data="dataList"
    :pagination="pagination"
    :batch-actions="batchActions"
    :row-operations="rowOperations"
    :selected-count="changeList.length"
    :show-export="false"
    :table-props="{
      rowKey: 'tableName',
      'default-expand-all': true,
      adaptiveConfig: { offsetBottom: 45 }
    }"
    @search="onSearch"
    @reset="resetForm()"
    @refresh="onSearch"
    @batch-action="handleBatchAction"
    @row-operation="handleRowOperation"
    @selection-change="handleSelectionChange"
    @page-size-change="handleSizeChange"
    @page-current-change="handleCurrentChange"
  />
</template>
