<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useTableActionHandlers } from "@/hooks/useTableActionHandlers";
import { useJob } from "./utils/hook";
import editForm from "./form.vue";
import { ReCrudTablePage } from "@/components/ReCrudTablePage";
import { ReFormDialog } from "@/components/ReFormDialog";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { TableAction } from "@/components/ReTableActions/src/types";
import type { BatchAction } from "@/components/ReBatchActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";

// 岗位管理（name / jobSort / enabled），与 system/jobs 的定时任务管理是两个不同模块
defineOptions({
  // 定义组件的名称
  name: "Job"
});
const { t } = useI18n();
const {
  formQuery,
  loading,
  columns,
  dataList,
  multipleSelection,
  pagination,
  dictsDetails,
  onSearch,
  resetForm,
  openDialog,
  handleDelete,
  handleSizeChange,
  handleCurrentChange,
  handleSelectionChange,
  deleteAll,
  exportClick,
  formRef,
  dialogVisible,
  dialogLoading,
  dialogTitle,
  dialogFormInline,
  handleSave
} = useJob();

const searchFields = computed<SearchFormField[]>(() => [
  {
    label: t("pages.system.job.search.name"),
    prop: "name",
    type: "input",
    placeholder: t("pages.system.job.placeholders.name"),
    clearable: true,
    width: "200px"
  },
  {
    label: "",
    prop: "createTime",
    type: "daterange"
  },
  {
    label: t("pages.system.job.search.status"),
    prop: "enabled",
    type: "select",
    placeholder: t("pages.system.job.search.statusPlaceholder"),
    clearable: true,
    width: "180px",
    options: dictsDetails.value.map(item => ({
      label: item.label,
      value: item.value
    }))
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
    type: "primary",
    icon: "ep:delete",
    action: "delete",
    confirm: true,
    confirmMessage: row =>
      t("pages.system.job.messages.deleteConfirm", { name: row.name })
  }
]);

const { handleAction: handleTableAction } = useTableActionHandlers({
  add: () => openDialog(),
  edit: () => openDialog("edit", multipleSelection[0]),
  delete: () => deleteAll(),
  export: () => exportClick()
});

const { handleAction: handleRowOperation } = useTableActionHandlers<any>({
  edit: row => openDialog("edit", row),
  delete: row => handleDelete(row)
});
</script>

<template>
  <div class="main">
    <ReCrudTablePage
      :title="t('pages.system.job.title')"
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

    <ReFormDialog
      v-model:visible="dialogVisible"
      :title="dialogTitle"
      :loading="dialogLoading"
      width="40%"
      :destroy-on-close="true"
      @save="handleSave"
    >
      <editForm ref="formRef" :formInline="dialogFormInline" />
    </ReFormDialog>
  </div>
</template>

<style lang="scss" scoped>
:deep(.el-dropdown-menu__item i) {
  margin: 0;
}

.search-form {
  :deep(.el-form-item) {
    margin-bottom: 12px;
  }
}
</style>
