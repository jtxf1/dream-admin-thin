<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useTableActionHandlers } from "@/hooks/useTableActionHandlers";
import { useStorage } from "./utils/hook";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import { ReCrudTablePage } from "@/components/ReCrudTablePage";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { TableAction } from "@/components/ReTableActions/src/types";
import type { BatchAction } from "@/components/ReBatchActions/src/types";

defineOptions({
  // 定义组件的名称
  name: "ToolLocalStorage"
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
  handleSizeChange,
  handleCurrentChange,
  handleSelectionChange,
  deleteAll,
  exportClick,
  formUpload
} = useStorage();

const searchFields = computed<SearchFormField[]>(() => [
  {
    label: t("pages.sysTools.storage.search.createDate"),
    prop: "createTime",
    type: "daterange"
  }
]);

const tableActions = computed<TableAction[]>(() => [
  {
    label: t("pages.sysTools.storage.actions.upload"),
    type: "primary",
    icon: "ep:upload-filled",
    action: "upload"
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

const { handleAction: handleTableAction } = useTableActionHandlers({
  upload: () => formUpload(),
  edit: () => openDialog("edit", multipleSelection[0]),
  delete: () => deleteAll(),
  export: () => exportClick()
});
</script>

<template>
  <ReCrudTablePage
    :title="t('pages.sysTools.storage.title')"
    :search-fields="searchFields"
    :search-model="formQuery"
    :loading="loading"
    :columns="columns"
    :data="dataList"
    :pagination="pagination"
    :table-actions="tableActions"
    :batch-actions="batchActions"
    :selected-count="multipleSelection.length"
    :table-props="{ 'default-expand-all': true }"
    @search="onSearch"
    @reset="resetForm()"
    @refresh="onSearch"
    @table-action="handleTableAction"
    @batch-action="handleTableAction"
    @selection-change="handleSelectionChange"
    @page-size-change="handleSizeChange"
    @page-current-change="handleCurrentChange"
    @export="exportClick"
  >
    <template #image="{ row, index }">
      <el-image
        v-if="row?.type === '图像' || row?.type === '图片'"
        preview-teleported
        loading="lazy"
        :src="row.path"
        :preview-src-list="dataList.map(v => v.path)"
        :initial-index="index"
        fit="cover"
        class="w-25 h-25"
      />
      <el-avatar
        v-if="row?.type !== '图像' && row?.type !== '图片'"
        :icon="useRenderIcon('ep:files')"
      />
    </template>
  </ReCrudTablePage>
</template>
