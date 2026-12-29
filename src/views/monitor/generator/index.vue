<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useGenerator, useDetail } from "./hook";
import { PureTableBar } from "@/components/RePureTableBar";
import { ReSearchForm } from "@/components/ReSearchForm";
import { ReTableActions } from "@/components/ReTableActions";
import { ReTableOperation } from "@/components/ReTableOperation";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { TableAction } from "@/components/ReTableActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";

defineOptions({
  name: "Generator"
});

const { t } = useI18n();
const { toDetail } = useDetail();
const {
  form,
  loading,
  columns,
  dataList,
  pagination,
  changeList,
  onSearch,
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

const tableActions = computed<TableAction[]>(() => [
  {
    label: t("pages.monitor.generator.actions.sync"),
    type: "success",
    icon: "ep:refresh",
    action: "sync",
    disabled: count => count <= 0
  }
]);

const handleTableAction = (action: string) => {
  if (action === "sync") {
    syncCode(null);
  }
};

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

const handleRowOperation = (action: string, row: any) => {
  switch (action) {
    case "preview":
      toDetail({
        id: row.tableName,
        name: "TabQueryDetail",
        path: "queryDetail",
        title: t("pages.monitor.generator.actions.preview"),
        apiName: row.remark
      });
      break;
    case "download":
      downloadCode(row.tableName);
      break;
    case "config":
      toDetail({
        id: row.tableName,
        name: "TabQueryPreview",
        path: "preview",
        title: t("pages.monitor.generator.actions.config"),
        apiName: row.remark
      });
      break;
    case "generate":
      generateCode(row.tableName);
      break;
  }
};
</script>

<template>
  <div class="main">
    <ReSearchForm
      :fields="searchFields"
      :model="form"
      :loading="loading"
      @search="onSearch"
      @reset="onSearch"
    />

    <PureTableBar
      :title="t('pages.monitor.generator.title')"
      :columns="columns"
      @refresh="onSearch"
    >
      <template #buttons>
        <ReTableActions
          :actions="tableActions"
          :selectedCount="changeList.length"
          :loading="loading"
          @action="handleTableAction"
        />
      </template>
      <template v-slot="{ size, dynamicColumns }">
        <pure-table
          row-key="tableName"
          adaptive
          :adaptiveConfig="{ offsetBottom: 45 }"
          align-whole="center"
          showOverflowTooltip
          table-layout="auto"
          default-expand-all
          stripe
          :loading="loading"
          :size="size"
          :data="dataList"
          :columns="dynamicColumns"
          :pagination="pagination"
          :header-cell-style="{
            background: 'var(--el-fill-color-light)',
            color: 'var(--el-text-color-primary)'
          }"
          @selection-change="handleSelectionChange"
          @page-size-change="handleSizeChange"
          @page-current-change="handleCurrentChange"
        >
          <template #operation="{ row }">
            <ReTableOperation
              :row="row"
              :size="size"
              :operations="rowOperations"
              @operation="handleRowOperation"
            />
          </template>
        </pure-table>
      </template>
    </PureTableBar>
  </div>
</template>

<style scoped lang="scss">
:deep(.el-dropdown-menu__item i) {
  margin: 0;
}

.main-content {
  margin: 24px 24px 0 !important;
}

.search-form {
  :deep(.el-form-item) {
    margin-bottom: 12px;
  }
}
</style>
