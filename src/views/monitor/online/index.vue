<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useTableActionHandlers } from "@/hooks/useTableActionHandlers";
import { useOnline } from "./hook";
import { ReCrudTablePage } from "@/components/ReCrudTablePage";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { BatchAction } from "@/components/ReBatchActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";

defineOptions({
  name: "OnlineUser"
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
  handleDelete,
  handleSizeChange,
  handleCurrentChange,
  handleSelectionChange,
  deleteAll,
  exportClick
} = useOnline();

const searchFields = computed<SearchFormField[]>(() => [
  {
    label: t("pages.monitor.online.fields.username"),
    prop: "username",
    type: "input",
    placeholder: t("pages.monitor.online.search.usernamePlaceholder"),
    clearable: true,
    width: "180px"
  }
]);

const batchActions = computed<BatchAction[]>(() => [
  {
    label: t("pages.monitor.online.actions.forceOffline"),
    type: "success",
    icon: "ri:plane-line",
    action: "forceOffline"
  }
]);

const rowOperations = computed<TableOperation[]>(() => [
  {
    label: t("pages.monitor.online.actions.forceOffline"),
    type: "primary",
    icon: "ri:plane-line",
    action: "offline",
    confirm: true,
    confirmMessage: row =>
      t("pages.monitor.online.messages.offlineConfirm", {
        name: row.nickName
      })
  }
]);

const { handleAction: handleBatchAction } = useTableActionHandlers({
  forceOffline: () => deleteAll()
});

const { handleAction: handleRowOperation } = useTableActionHandlers<any>({
  offline: row => handleDelete(row)
});
</script>

<template>
  <ReCrudTablePage
    :title="t('pages.monitor.online.title')"
    :search-fields="searchFields"
    :search-model="formQuery"
    :loading="loading"
    :columns="columns"
    :data="dataList"
    :pagination="pagination"
    :batch-actions="batchActions"
    :row-operations="rowOperations"
    :selected-count="multipleSelection.length"
    @search="onSearch"
    @reset="resetForm()"
    @refresh="onSearch"
    @batch-action="handleBatchAction"
    @row-operation="handleRowOperation"
    @selection-change="handleSelectionChange"
    @page-size-change="handleSizeChange"
    @page-current-change="handleCurrentChange"
    @export="exportClick"
  />
</template>
