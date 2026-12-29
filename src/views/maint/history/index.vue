<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useHistory } from "./utils/hook";
import type { FormProps } from "./utils/types";
import { PureTableBar } from "@/components/RePureTableBar";
import { ReSearchForm } from "@/components/ReSearchForm";
import { ReTableActions } from "@/components/ReTableActions";
import { ReTableOperation } from "@/components/ReTableOperation";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { TableAction } from "@/components/ReTableActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";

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
const tableRef = ref();
const rowRef = ref();
const newFormInline = ref(props.formInline);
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

const tableActions = computed<TableAction[]>(() => [
  {
    label: t("common.delete"),
    type: "danger",
    icon: "ep:delete",
    action: "delete",
    disabled: count => count <= 0
  },
  {
    label: t("pages.maint.history.actions.export"),
    type: "warning",
    icon: "solar:upload-bold",
    action: "export"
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

const handleTableAction = (action: string) => {
  if (action === "delete") {
    deleteAll();
  } else if (action === "export") {
    exportClick();
  }
};

const handleRowOperation = (action: string, row: any) => {
  if (action === "delete") {
    handleDelete(row);
  }
};

const handleCurrentChange2 = (row?: any) => {
  rowRef.value = row;
};
function getRef() {
  return rowRef.value;
}
defineExpose({ getRef });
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
      :title="t('pages.maint.history.title')"
      :columns="columns"
      @refresh="onSearch"
    >
      <template #buttons>
        <div v-if="formInline?.id === null || formInline?.id === ''">
          <ReTableActions
            :actions="tableActions"
            :selectedCount="multipleSelection.length"
            :loading="loading"
            @action="handleTableAction"
          />
        </div>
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
          highlight-current-row
          @selection-change="handleSelectionChange"
          @page-size-change="handleSizeChange"
          @page-current-change="handleCurrentChange"
          @current-change="handleCurrentChange2"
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
