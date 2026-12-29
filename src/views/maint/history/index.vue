<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useHistory } from "./utils/hook";
import type { FormProps } from "./utils/types";
import { ReCrudTablePage } from "@/components/ReCrudTablePage";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { BatchAction } from "@/components/ReBatchActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";
import { useDialogForm } from "@/hooks/useDialogForm";
import { useTableActionHandlers } from "@/hooks/useTableActionHandlers";

const props = withDefaults(defineProps<FormProps>(), {
  formInline: () => ({
    id: ""
  })
});

defineOptions({
  // 定义组件的名称
  name: "MntDeployHistory"
});
const { t } = useI18n();
const rowRef = ref();
const { newFormInline } = useDialogForm(props);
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
} = useHistory(newFormInline);

const searchFields = computed<SearchFormField[]>(() => [
  {
    label: t("pages.maint.history.search.deployDate"),
    prop: "createTime",
    type: "daterange"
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
    label: t("common.delete"),
    type: "danger",
    icon: "ep:delete",
    action: "delete",
    confirm: true,
    confirmMessage: row =>
      t("pages.maint.history.messages.deleteConfirm", { name: row.name })
  }
]);

const { handleAction: handleBatchAction } = useTableActionHandlers({
  delete: () => deleteAll()
});

const { handleAction: handleRowOperation } = useTableActionHandlers<any>({
  delete: row => handleDelete(row)
});

const handleCurrentChange2 = (row?: any) => {
  rowRef.value = row;
};
function getRef() {
  return rowRef.value;
}
defineExpose({ getRef });
</script>

<template>
  <ReCrudTablePage
    :title="t('pages.maint.history.title')"
    :search-fields="searchFields"
    :search-model="formQuery"
    :loading="loading"
    :columns="columns"
    :data="dataList"
    :pagination="pagination"
    :batch-actions="batchActions"
    :row-operations="rowOperations"
    :selected-count="multipleSelection.length"
    :show-batch-actions="formInline?.id === null || formInline?.id === ''"
    :show-export="formInline?.id === null || formInline?.id === ''"
    :table-props="{
      'default-expand-all': true,
      'highlight-current-row': true
    }"
    @search="onSearch"
    @reset="resetForm()"
    @refresh="onSearch"
    @batch-action="handleBatchAction"
    @row-operation="handleRowOperation"
    @selection-change="handleSelectionChange"
    @page-size-change="handleSizeChange"
    @page-current-change="handleCurrentChange"
    @current-change="handleCurrentChange2"
    @export="exportClick"
  />
</template>
