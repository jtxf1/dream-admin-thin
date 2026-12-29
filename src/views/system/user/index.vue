<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useUser } from "./utils/hook";
import { PureTableBar } from "@/components/RePureTableBar";
import { ReSearchForm } from "@/components/ReSearchForm";
import { ReTableActions } from "@/components/ReTableActions";
import { ReBatchActions } from "@/components/ReBatchActions";
import { ReExport } from "@/components/ReExport";
import { ReTableOperation } from "@/components/ReTableOperation";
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
const formRef = ref();
const tableRef = ref();

const {
  form,
  loading,
  columns,
  dataList,
  treeData,
  treeLoading,
  selectedNum,
  pagination,
  userEdit,
  onSearch,
  resetForm,
  onbatchDel,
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

const handleTableAction = (action: string) => {
  switch (action) {
    case "add":
      openDialog();
      break;
    case "edit":
      openDialog("edit", userEdit.user);
      break;
    case "delete":
      onbatchDel();
      break;
    case "export":
      exportClick();
      break;
    case "resetBatch":
      handleResetBatch();
      break;
  }
};

const handleRowOperation = (action: string, row: any) => {
  switch (action) {
    case "edit":
      openDialog("edit", row);
      break;
    case "delete":
      handleDelete(row);
      break;
    case "upload":
      handleUpload(row);
      break;
    case "reset":
      handleReset(row);
      break;
  }
};

// 重置表单时清空部门树选中状态
const handleResetForm = formEl => {
  resetForm(formEl);
  // 清空ReDeptTree组件的选中状态
  treeRef.value?.onTreeReset(true);
};

// 搜索时获取部门树选中值作为搜索条件
const handleSearch = () => {
  // 调用ReDeptTree组件的testClick方法来获取选中的值
  treeRef.value?.testClick();
  onSearch();
};
</script>

<template>
  <div class="flex justify-between">
    <ReDeptTree
      ref="treeRef"
      class="min-w-[200px] mr-2"
      :visible="false"
      :treeData="treeData"
      :treeLoading="treeLoading"
      @tree-select="onTreeSelect"
    />
    <div class="w-[calc(100%-200px)]">
      <ReSearchForm
        :fields="searchFields"
        :model="form"
        :loading="loading"
        @search="handleSearch"
        @reset="handleResetForm(formRef)"
      />

      <PureTableBar
        :title="t('pages.system.user.title')"
        :columns="columns"
        @refresh="onSearch"
      >
        <template #buttons>
          <ReTableActions
            :actions="tableActions"
            :selectedCount="selectedNum"
            :loading="loading"
            @action="handleTableAction"
          />
          <ReBatchActions
            :actions="batchActions"
            :selectedCount="selectedNum"
            @batchAction="handleTableAction"
          />
          <ReExport :loading="loading" @export="exportClick" />
        </template>
        <template v-slot="{ size, dynamicColumns }">
          <pure-table
            ref="tableRef"
            row-key="id"
            adaptive
            stripe
            align-whole="center"
            table-layout="auto"
            :loading="loading"
            :size="size"
            :data="dataList"
            :columns="dynamicColumns"
            :pagination="pagination"
            :paginationSmall="size === 'small' ? true : false"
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
  </div>
</template>

<style scoped lang="scss">
/* 使用Tailwind工具类替代原有样式 */

/* .search-form 已通过class="search-form bg-bg_color w-[99/100] pl-8 pt-[12px] space-y-3"实现 */
</style>
