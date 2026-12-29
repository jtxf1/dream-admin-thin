<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useTableActionHandlers } from "@/hooks/useTableActionHandlers";
import { useUser } from "./utils/hook";
import { ReCrudTablePage } from "@/components/ReCrudTablePage";
import { ReDeptTree } from "@/components/ReDeptTree";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { TableAction } from "@/components/ReTableActions/src/types";
import type { BatchAction } from "@/components/ReBatchActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";

defineOptions({
  name: "User"
});

const { t } = useI18n();
const treeRef = ref();
const tableRef = ref();

const {
  formQuery,
  loading,
  columns,
  dataList,
  multipleSelection,
  treeData,
  treeLoading,
  pagination,
  userEdit,
  onSearch,
  resetForm,
  deleteAll,
  openDialog,
  onTreeSelect,
  handleDelete,
  handleUpload,
  handleReset,
  handleSizeChange,
  handleCurrentChange,
  handleSelectionChange,
  handleResetBatch,
  exportClick
} = useUser(tableRef);

const searchFields = computed<SearchFormField[]>(() => [
  {
    label: t("pages.system.user.search.userName"),
    prop: "blurry",
    type: "input",
    placeholder: t("pages.system.user.search.userNamePlaceholder"),
    clearable: true,
    width: "160px"
  },
  {
    label: "",
    prop: "createTime",
    type: "daterange"
  },
  {
    label: t("pages.system.user.search.status"),
    prop: "enabled",
    type: "select",
    placeholder: t("common.selectPlaceholder"),
    clearable: true,
    width: "160px",
    options: [
      { label: t("common.active"), value: "true" },
      { label: t("common.locked"), value: "false" }
    ]
  }
]);

const tableActions = computed<TableAction[]>(() => [
  {
    label: t("pages.system.user.actions.addUser"),
    type: "success",
    icon: "ri:add-circle-line",
    action: "add",
    disabled: () => false
  },
  {
    label: t("pages.system.user.actions.editUser"),
    type: "primary",
    icon: "ep:edit-pen",
    action: "edit",
    disabled: count => count !== 1
  }
]);

const batchActions = computed<BatchAction[]>(() => [
  {
    label: t("pages.system.user.actions.deleteUser"),
    type: "danger",
    icon: "ep:delete",
    action: "delete",
    disabled: count => count <= 0
  },
  {
    label: t("pages.system.user.actions.resetPassword"),
    type: "warning",
    icon: "ep:refresh",
    action: "resetBatch",
    disabled: count => count <= 0
  }
]);

const rowOperations = computed<TableOperation[]>(() => [
  {
    label: t("pages.system.user.actions.modify"),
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
      t("pages.system.user.messages.deleteConfirm", { id: row.id })
  },
  {
    label: t("pages.system.user.actions.uploadAvatar"),
    type: "info",
    icon: "ri:upload-line",
    action: "upload",
    visible: () => true
  },
  {
    label: t("pages.system.user.actions.resetPassword"),
    type: "warning",
    icon: "ri:lock-password-line",
    action: "reset",
    visible: () => true
  }
]);

const { handleAction: handleTableAction } = useTableActionHandlers({
  add: () => openDialog(),
  edit: () => openDialog("edit", userEdit.user),
  delete: () => deleteAll(),
  export: () => exportClick(),
  resetBatch: () => handleResetBatch()
});

const { handleAction: handleRowOperation } = useTableActionHandlers<any>({
  edit: row => openDialog("edit", row),
  delete: row => handleDelete(row),
  upload: row => handleUpload(row),
  reset: row => handleReset(row)
});

// 重置表单时清空部门树选中状态
const handleResetForm = () => {
  formQuery.deptId = undefined;
  formQuery.deptIds = [];
  resetForm();
  // 清空ReDeptTree组件的选中状态
  treeRef.value?.onTreeReset(true);
};

// 搜索时获取部门树选中值作为搜索条件
// testClick 会 emit tree-select，由 onTreeSelect 统一触发一次查询；
// 若此处再调用 onSearch 会发起两个并发请求，结果叠加导致列表出现重复数据
const handleSearch = () => {
  if (treeRef.value?.testClick) {
    treeRef.value.testClick();
  } else {
    onSearch();
  }
};
</script>

<template>
  <div class="flex justify-between">
    <ReDeptTree
      ref="treeRef"
      class="w-50 shrink-0 mr-2"
      :visible="false"
      :treeData="treeData"
      :treeLoading="treeLoading"
      @tree-select="onTreeSelect"
    />
    <div class="flex-1 min-w-0">
      <ReCrudTablePage
        ref="tableRef"
        :title="t('pages.system.user.title')"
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
        @search="handleSearch"
        @reset="handleResetForm"
        @refresh="onSearch"
        @table-action="handleTableAction"
        @batch-action="handleTableAction"
        @row-operation="handleRowOperation"
        @selection-change="handleSelectionChange"
        @page-size-change="handleSizeChange"
        @page-current-change="handleCurrentChange"
        @export="exportClick"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
/* 使用Tailwind工具类替代原有样式 */

/* .search-form 已通过class="search-form bg-bg_color w-[99/100] pl-8 pt-[12px] space-y-3"实现 */
</style>
