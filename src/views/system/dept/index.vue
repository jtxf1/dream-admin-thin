<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useTableActionHandlers } from "@/hooks/useTableActionHandlers";
import { useDept } from "./utils/hook";
import editForm from "./form.vue";
import { ReFormDialog } from "@/components/ReFormDialog";
import { ReCrudTablePage } from "@/components/ReCrudTablePage";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { TableAction } from "@/components/ReTableActions/src/types";
import type { BatchAction } from "@/components/ReBatchActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";

defineOptions({
  name: "Dept"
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
  formRef,
  dialogVisible,
  dialogLoading,
  dialogTitle,
  dialogFormInline,
  handleSave
} = useDept();

const searchFields = computed<SearchFormField[]>(() => [
  {
    label: t("pages.system.dept.search.nameLabel"),
    prop: "name",
    type: "input",
    placeholder: t("pages.system.dept.placeholders.name"),
    clearable: true,
    width: "200px"
  },
  {
    label: t("pages.system.dept.search.statusLabel"),
    prop: "enabled",
    type: "select",
    placeholder: t("pages.system.dept.placeholders.status"),
    clearable: true,
    width: "180px",
    options: [
      { label: t("common.enable"), value: true },
      { label: t("common.disable"), value: false }
    ]
  },
  {
    label: "",
    prop: "createTime",
    type: "daterange"
  }
]);

const tableActions = computed<TableAction[]>(() => [
  {
    label: t("pages.system.dept.actions.addDept"),
    type: "primary",
    icon: "ri:add-circle-line",
    action: "add"
  }
]);

const batchActions = computed<BatchAction[]>(() => [
  {
    label: t("pages.system.dept.actions.deleteDept"),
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
      t("pages.system.dept.messages.deleteConfirm", { name: row.name })
  }
]);

const { handleAction: handleTableAction } = useTableActionHandlers({
  add: () => openDialog(),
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
      :title="t('pages.system.dept.title')"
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
/* 使用Tailwind工具类替代原有样式 */

/* .search-form 已通过class="search-form bg-bg_color w-[99/100] pl-8 pt-[12px] space-y-3"实现 */
</style>
