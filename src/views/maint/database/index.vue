<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useDatabase } from "./utils/hook";
import { PureTableBar } from "@/components/RePureTableBar";
import { ReSearchForm } from "@/components/ReSearchForm";
import { ReTableActions } from "@/components/ReTableActions";
import { ReBatchActions } from "@/components/ReBatchActions";
import { ReExport } from "@/components/ReExport";
import { ReTableOperation } from "@/components/ReTableOperation";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { TableAction } from "@/components/ReTableActions/src/types";
import type { BatchAction } from "@/components/ReBatchActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";

defineOptions({
  // 定义组件的名称
  name: "MntDatabase"
});
const { t } = useI18n();
const tableRef = ref();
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

const handleTableAction = (action: string) => {
  switch (action) {
    case "add":
      openDialog();
      break;
    case "edit":
      openDialog("edit", multipleSelection[0]);
      break;
    case "delete":
      deleteAll();
      break;
    case "export":
      exportClick();
      break;
    case "runScript":
      formUpload(
        t("pages.maint.database.actions.runScript"),
        multipleSelection[0]
      );
      break;
  }
};

const handleRowOperation = (action: string, row: any) => {
  if (action === "edit") {
    openDialog("edit", row);
  } else if (action === "delete") {
    handleDelete(row);
  }
};
</script>

<template>
  <div class="main">
    <ReSearchForm
      :fields="searchFields"
      :model="formQuery"
      :loading="loading"
      @search="onSearch"
      @reset="resetForm()"
    />

    <PureTableBar
      :title="t('pages.maint.database.title')"
      :columns="columns"
      @refresh="onSearch"
    >
      <template #buttons>
        <ReTableActions
          :actions="tableActions"
          :selectedCount="multipleSelection.length"
          :loading="loading"
          @action="handleTableAction"
        />
        <ReBatchActions
          :actions="batchActions"
          :selectedCount="multipleSelection.length"
          @batchAction="handleTableAction"
        />
        <ReExport :loading="loading" @export="exportClick" />
      </template>
      <template v-slot="{ size, dynamicColumns }">
        <pure-table
          ref="tableRef"
          row-key="id"
          align-whole="center"
          table-layout="auto"
          :loading="loading"
          :size="size"
          stripe
          adaptive
          :adaptiveConfig="{ offsetBottom: 108 }"
          :data="dataList"
          :columns="dynamicColumns"
          :pagination="pagination"
          :paginationSmall="size === 'small' ? true : false"
          showOverflowTooltip
          default-expand-all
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
