<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useTableActionHandlers } from "@/hooks/useTableActionHandlers";
import { useRole } from "./utils/hook";
import editForm from "./form.vue";
import { ReCrudTablePage } from "@/components/ReCrudTablePage";
import { ReFormDialog } from "@/components/ReFormDialog";
import { ReDeptTree } from "@/components/ReDeptTree";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { TableAction } from "@/components/ReTableActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";

defineOptions({
  name: "Role"
});

const { t } = useI18n();

const {
  formQuery,
  loading,
  columns,
  dataList,
  pagination,
  treeData,
  treeLoading,
  currentRow,
  parentId,
  onTreeSelect,
  onSearch,
  resetForm,
  openDialog,
  handleDelete,
  handleSizeChange,
  handleCurrentChange,
  handleCurrentChange1,
  handleSelectionChange,
  exportClick,
  formRef: dialogFormRef,
  dialogVisible,
  dialogLoading,
  dialogTitle,
  dialogFormInline,
  handleSave
} = useRole();
const searchFields = computed<SearchFormField[]>(() => [
  {
    label: t("pages.system.role.search.nameLabel"),
    prop: "blurry",
    type: "input",
    placeholder: t("pages.system.role.placeholders.name"),
    clearable: true,
    width: "200px"
  },
  {
    label: "",
    prop: "createTime",
    type: "daterange"
  }
]);

const tableActions = computed<TableAction[]>(() => [
  {
    label: t("pages.system.role.actions.addRole"),
    type: "primary",
    icon: "ri:add-circle-line",
    action: "add",
    disabled: () => false
  }
]);

const rowOperations = computed<TableOperation[]>(() => [
  {
    label: t("pages.system.role.actions.modify"),
    type: "primary",
    icon: "ep:edit-pen",
    action: "edit",
    visible: () => true
  },
  {
    label: t("common.delete"),
    type: "danger",
    icon: "ep:delete",
    action: "delete",
    visible: () => true,
    confirm: true,
    confirmMessage: row =>
      t("pages.system.role.messages.deleteConfirm", { name: row.name })
  }
]);

const { handleAction: handleTableAction } = useTableActionHandlers({
  add: () => openDialog(),
  export: () => exportClick()
});

const { handleAction: handleRowOperation } = useTableActionHandlers<any>({
  edit: row => openDialog("edit", row),
  delete: row => handleDelete(row)
});
</script>

<template>
  <div class="flex justify-between">
    <ReCrudTablePage
      class="w-[calc(90%-180px)]"
      :title="t('pages.system.role.title')"
      :search-fields="searchFields"
      :search-model="formQuery"
      :loading="loading"
      :columns="columns"
      :data="dataList"
      :pagination="pagination"
      :table-actions="tableActions"
      :row-operations="rowOperations"
      :table-props="{ 'highlight-current-row': true }"
      @search="onSearch"
      @reset="resetForm()"
      @refresh="onSearch"
      @table-action="handleTableAction"
      @row-operation="handleRowOperation"
      @selection-change="handleSelectionChange"
      @page-size-change="handleSizeChange"
      @page-current-change="handleCurrentChange"
      @current-change="handleCurrentChange1"
      @export="exportClick"
    />
    <ReDeptTree
      v-model:currentRow="currentRow"
      v-model:deptId="parentId"
      class="w-[calc(25%-180px)]"
      :treeData="treeData"
      :treeLoading="treeLoading"
      @tree-select="onTreeSelect"
    />

    <ReFormDialog
      v-model:visible="dialogVisible"
      :title="dialogTitle"
      :loading="dialogLoading"
      width="40%"
      :destroy-on-close="true"
      @save="handleSave"
    >
      <editForm ref="dialogFormRef" :formInline="dialogFormInline" />
    </ReFormDialog>
  </div>
</template>
