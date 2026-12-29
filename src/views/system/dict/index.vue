<script setup lang="ts">
import { computed, reactive } from "vue";
import { useI18n } from "vue-i18n";
import { useTableActionHandlers } from "@/hooks/useTableActionHandlers";
import { useDept } from "./utils/hook";
import editForm from "./form.vue";
import editFormDetail from "./formDictDetail.vue";
import { ReFormDialog } from "@/components/ReFormDialog";
import { ReCrudTablePage } from "@/components/ReCrudTablePage";
import { ReSearchForm } from "@/components/ReSearchForm";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { TableAction } from "@/components/ReTableActions/src/types";
import type { BatchAction } from "@/components/ReBatchActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";
import splitpane, { ContextProps } from "@/components/ReSplitPane";

defineOptions({
  // 定义组件的名称
  name: "Dict"
});
const { t } = useI18n();

const settingLR: ContextProps = reactive({
  minPercent: 20,
  defaultPercent: 40,
  split: "vertical"
});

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
  handleRowClick,
  dataListDictDetail,
  loadingDictDetail,
  paginationDictDetail,
  columnsDictDetail,
  onSearchDictDetail,
  handleSizeChange1,
  handleCurrentChange1,
  openDialog1,
  handleDelete1,
  formRef,
  dialogVisible,
  dialogLoading,
  dialogTitle,
  dialogFormInline,
  handleSave,
  detailFormRef,
  detailDialogVisible,
  detailDialogLoading,
  detailDialogTitle,
  detailDialogFormInline,
  handleSaveDetail
} = useDept();

const searchFields = computed<SearchFormField[]>(() => [
  {
    label: t("pages.system.dict.search.name"),
    prop: "blurry",
    type: "input",
    placeholder: t("pages.system.dict.placeholders.name"),
    clearable: true,
    width: "200px"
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

const detailTableActions = computed<TableAction[]>(() => [
  {
    label: t("common.add"),
    type: "primary",
    icon: "ri:add-circle-line",
    action: "add"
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
      t("pages.system.dict.messages.deleteConfirm", { name: row.name })
  }
]);

const detailRowOperations = computed<TableOperation[]>(() => [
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
      t("pages.system.dict.messages.deleteDetailConfirm", { name: row.label })
  }
]);

const { handleAction: handleTableAction } = useTableActionHandlers({
  add: () => openDialog(),
  edit: () => openDialog("edit", multipleSelection[0]),
  delete: () => deleteAll(),
  export: () => exportClick()
});

const handleDetailTableAction = (action: string) => {
  if (action === "add") {
    openDialog1();
  }
};

const { handleAction: handleRowOperation } = useTableActionHandlers<any>({
  edit: row => openDialog("edit", row),
  delete: row => handleDelete(row)
});

const handleDetailRowOperation = (action: string, row: any) => {
  if (action === "edit") {
    openDialog1("edit", row);
  } else if (action === "delete") {
    handleDelete1(row);
  }
};
</script>

<template>
  <div class="main dict-page">
    <ReSearchForm
      :fields="searchFields"
      :model="formQuery"
      :loading="loading"
      @search="onSearch"
      @reset="resetForm()"
    />

    <splitpane :splitSet="settingLR">
      <!-- #paneL 表示指定该组件为左侧面板 -->
      <template #paneL>
        <!-- 自定义左侧面板的内容 -->
        <el-scrollbar>
          <div class="dv-a">
            <ReCrudTablePage
              :title="t('pages.system.dict.title')"
              :show-search="false"
              :search-model="formQuery"
              :loading="loading"
              :columns="columns"
              :data="dataList"
              :pagination="pagination"
              :table-actions="tableActions"
              :batch-actions="batchActions"
              :row-operations="rowOperations"
              :selected-count="multipleSelection.length"
              :table-props="{
                'default-expand-all': true,
                onRowClick: handleRowClick
              }"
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
        </el-scrollbar>
      </template>
      <!-- #paneR 表示指定该组件为右侧面板 -->
      <template #paneR>
        <el-scrollbar>
          <div class="dv-b">
            <ReCrudTablePage
              :title="t('pages.system.dict.detailTitle')"
              :show-search="false"
              :search-model="formQuery"
              :loading="loadingDictDetail"
              :columns="columnsDictDetail"
              :data="dataListDictDetail"
              :pagination="paginationDictDetail"
              :table-actions="detailTableActions"
              :show-batch-actions="false"
              :show-export="false"
              :row-operations="detailRowOperations"
              :table-props="{ 'default-expand-all': true }"
              @refresh="onSearchDictDetail"
              @table-action="handleDetailTableAction"
              @row-operation="handleDetailRowOperation"
              @page-size-change="handleSizeChange1"
              @page-current-change="handleCurrentChange1"
            />
          </div>
        </el-scrollbar>
      </template>
    </splitpane>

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
    <ReFormDialog
      v-model:visible="detailDialogVisible"
      :title="detailDialogTitle"
      :loading="detailDialogLoading"
      width="40%"
      :destroy-on-close="true"
      @save="handleSaveDetail"
    >
      <editFormDetail
        ref="detailFormRef"
        :formInline="detailDialogFormInline"
      />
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

.dict-page {
  width: 100%;
  height: calc(110vh - 300px);
}
</style>
