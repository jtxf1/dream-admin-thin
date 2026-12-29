<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useDept } from "./utils/hook";
import editForm from "./form.vue";
import { ReFormDialog } from "@/components/ReFormDialog";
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
  name: "Dept"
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
  dictsDetails,
  onSearch,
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
      @reset="onSearch"
    />

    <PureTableBar
      :title="t('pages.system.job.title')"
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
          adaptive
          stripe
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
