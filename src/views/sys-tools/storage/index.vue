<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useStorage } from "./utils/hook";
import { PureTableBar } from "@/components/RePureTableBar";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import { ReSearchForm } from "@/components/ReSearchForm";
import { ReTableActions } from "@/components/ReTableActions";
import { ReBatchActions } from "@/components/ReBatchActions";
import { ReExport } from "@/components/ReExport";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { TableAction } from "@/components/ReTableActions/src/types";
import type { BatchAction } from "@/components/ReBatchActions/src/types";

defineOptions({
  // 定义组件的名称
  name: "ToolLocalStorage"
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

const handleTableAction = (action: string) => {
  switch (action) {
    case "upload":
      formUpload();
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
      :title="t('pages.sysTools.storage.title')"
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
          <template #image="{ row, index }">
            <el-image
              v-if="row?.type === '图像' || row?.type === '图片'"
              preview-teleported
              loading="lazy"
              :src="row.path"
              :preview-src-list="dataList.map(v => v.path)"
              :initial-index="index"
              fit="cover"
              class="w-[100px] h-[100px]"
            />
            <el-avatar
              v-if="row?.type !== '图像' && row?.type !== '图片'"
              :icon="useRenderIcon('ep:files')"
            />
          </template>
        </pure-table>
      </template>
    </PureTableBar>
  </div>
</template>
