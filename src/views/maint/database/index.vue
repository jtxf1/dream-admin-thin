<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useTableActionHandlers } from "@/hooks/useTableActionHandlers";
import { useDatabase } from "./utils/hook";
import { ReCrudTablePage } from "@/components/ReCrudTablePage";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { TableAction } from "@/components/ReTableActions/src/types";
import type { BatchAction } from "@/components/ReBatchActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";

defineOptions({
  // 定义组件的名称
  name: "MntDatabase"
});
const { t } = useI18n();
const {
  formQuery,
  loading,
  columns,
  dataList,
  multipleSelection,
  pagination,
  onSearch,
  resetForm,
  openDialog,
  handleDelete,
  handleSizeChange,
  handleCurrentChange,
  handleSelectionChange,
  deleteAll,
  exportClick,
  formUpload
} = useDatabase();

const searchFields = computed<SearchFormField[]>(() => [
  {
    label: t("pages.maint.database.search.name"),
    prop: "name",
    type: "input",
    placeholder: t("pages.maint.database.fields.namePlaceholder"),
    clearable: true,
    width: "200px"
  },
  {
    label: t("pages.maint.database.search.createTime"),
    prop: "createTime",
    type: "daterange"
  }
]);

const tableActions = computed<TableAction[]>(() => [
  {
    label: t("common.add"),
    type: "primary",
    icon: "ri:add-circle-line",
    action: "add"
  },
  {
    label: t("common.edit"),
    type: "success",
    icon: "ep:edit-pen",
    action: "edit",
    disabled: count => count !== 1
  }
]);

const batchActions = computed<BatchAction[]>(() => [
  {
    label: t("common.delete"),
    type: "danger",
    icon: "ep:delete",
    action: "delete",
    disabled: count => count <= 0
  },
  {
    label: t("pages.maint.database.actions.runScript"),
    type: "warning",
    icon: "solar:upload-bold",
    action: "runScript",
    disabled: count => count !== 1
  }
]);

const rowOperations = computed<TableOperation[]>(() => [
  {
    label: t("common.edit"),
    type: "primary",
    icon: "ep:edit-pen",
    action: "edit"
  },
  {
    label: t("common.delete"),
    type: "danger",
    icon: "ep:delete",
    action: "delete",
    confirm: true,
    confirmMessage: row =>
      t("pages.maint.database.messages.deleteConfirm", { name: row.name })
  }
]);

const { handleAction: handleTableAction } = useTableActionHandlers({
  add: () => openDialog(),
  edit: () => openDialog("edit", multipleSelection[0]),
  delete: () => deleteAll(),
  export: () => exportClick(),
  runScript: () =>
    formUpload(
      t("pages.maint.database.actions.runScript"),
      multipleSelection[0]
    )
});

const { handleAction: handleRowOperation } = useTableActionHandlers<any>({
  edit: row => openDialog("edit", row),
  delete: row => handleDelete(row)
});
</script>

<template>
  <ReCrudTablePage
    :title="t('pages.maint.database.title')"
    :search-fields="searchFields"
    :search-model="formQuery"
    :loading="loading"
    :columns="columns"
    :data="dataList"
    :pagination="pagination"
    :table-actions="tableActions"
    :batch-actions="batchActions"
    :row-operations="rowOperations"
    :selected-count="multipleSelection.length"
    :table-props="{ 'default-expand-all': true }"
    @search="onSearch"
    @reset="resetForm()"
    @refresh="onSearch"
    @table-action="handleTableAction"
    @batch-action="handleTableAction"
    @row-operation="handleRowOperation"
    @selection-change="handleSelectionChange"
    @page-size-change="handleSizeChange"
    @page-current-change="handleCurrentChange"
    @export="exportClick"
  />
</template>
