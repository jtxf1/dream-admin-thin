<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useTableActionHandlers } from "@/hooks/useTableActionHandlers";
import { useJobs } from "./utils/hook";
import { ReCrudTablePage } from "@/components/ReCrudTablePage";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { TableAction } from "@/components/ReTableActions/src/types";
import type { BatchAction } from "@/components/ReBatchActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";

// 定时任务管理（cronExpression / beanName / jobName），与 system/job 的岗位管理是两个不同模块
defineOptions({
  // 定义组件的名称
  name: "Jobs"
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
  runTask,
  recoverTask,
  openLogsDialog
} = useJobs();

const searchFields = computed<SearchFormField[]>(() => [
  {
    label: t("pages.system.jobs.search.jobName"),
    prop: "jobName",
    type: "input",
    placeholder: t("pages.system.jobs.placeholders.jobName"),
    clearable: true,
    width: "200px"
  },
  {
    label: t("pages.system.jobs.search.createDate"),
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
  },
  {
    label: t("pages.system.jobs.actions.logs"),
    type: "warning",
    icon: "ep:document",
    action: "logs"
  }
]);

const batchActions = computed<BatchAction[]>(() => [
  {
    label: t("common.delete"),
    type: "danger",
    icon: "ep:delete",
    action: "delete",
    disabled: count => count <= 0
  }
]);

const rowOperations = computed<TableOperation[]>(() => [
  {
    label: t("common.edit"),
    type: "primary",
    action: "edit"
  },
  {
    label: t("pages.system.jobs.actions.run"),
    type: "primary",
    action: "run"
  },
  {
    label: t("pages.system.jobs.actions.recover"),
    type: "primary",
    action: "recover"
  },
  {
    label: t("common.delete"),
    type: "primary",
    action: "delete",
    confirm: true,
    confirmMessage: row =>
      t("pages.system.jobs.messages.deleteConfirm", { name: row.jobName })
  }
]);

const { handleAction: handleTableAction } = useTableActionHandlers({
  add: () => openDialog(),
  edit: () => openDialog("edit", multipleSelection[0]),
  delete: () => deleteAll(),
  export: () => exportClick(),
  logs: () => openLogsDialog()
});

const { handleAction: handleRowOperation } = useTableActionHandlers<any>({
  edit: row => openDialog("edit", row),
  run: row => runTask(row.id),
  recover: row => recoverTask(row.id),
  delete: row => handleDelete(row)
});
</script>

<template>
  <ReCrudTablePage
    :title="t('pages.system.jobs.title')"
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
