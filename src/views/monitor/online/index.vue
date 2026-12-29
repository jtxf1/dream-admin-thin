<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useOnline } from "./hook";
import { PureTableBar } from "@/components/RePureTableBar";
import { ReSearchForm } from "@/components/ReSearchForm";
import { ReTableActions } from "@/components/ReTableActions";
import { ReTableOperation } from "@/components/ReTableOperation";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { TableAction } from "@/components/ReTableActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";

defineOptions({
  name: "OnlineUser"
});

const { t } = useI18n();
const {
  form,
  loading,
  columns,
  dataList,
  pagination,
  onSearch,
  handleOffline,
  handleSizeChange,
  handleCurrentChange,
  handleSelectionChange,
  handleOfflineAll,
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

const tableActions = computed<TableAction[]>(() => [
  {
    label: t("pages.monitor.online.actions.forceOffline"),
    type: "success",
    icon: "ri:plane-line",
    action: "forceOffline"
  },
  {
    label: t("pages.monitor.online.actions.export"),
    type: "warning",
    icon: "solar:upload-bold",
    action: "export"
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

const handleTableAction = (action: string) => {
  if (action === "forceOffline") {
    handleOfflineAll();
  } else if (action === "export") {
    exportClick();
  }
};

const handleRowOperation = (action: string, row: any) => {
  if (action === "offline") {
    handleOffline(row);
  }
};
</script>

<template>
  <div class="main">
    <ReSearchForm
      :fields="searchFields"
      :model="form"
      :loading="loading"
      @search="onSearch"
      @reset="onSearch"
    />

    <PureTableBar
      :title="t('pages.monitor.online.title')"
      :columns="columns"
      @refresh="onSearch"
    >
      <template #buttons>
        <ReTableActions
          :actions="tableActions"
          :selectedCount="0"
          :loading="loading"
          @action="handleTableAction"
        />
      </template>
      <template v-slot="{ size, dynamicColumns }">
        <pure-table
          row-key="id"
          align-whole="center"
          showOverflowTooltip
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

<style scoped lang="scss">
.search-form {
  :deep(.el-form-item) {
    margin-bottom: 12px;
  }
}
</style>
