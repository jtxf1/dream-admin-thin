<script setup lang="ts">
import { computed, ref, reactive } from "vue";
import { useI18n } from "vue-i18n";
import { useDept } from "./utils/hook";
import editForm from "./form.vue";
import editFormDetail from "./formDictDetail.vue";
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
import splitpane, { ContextProps } from "@/components/ReSplitPane";

defineOptions({
  // 定义组件的名称
  name: "Dict"
});
const { t } = useI18n();
const tableRef = ref();

const settingLR: ContextProps = reactive({
  minPercent: 20,
  defaultPercent: 40,
  split: "vertical"
});

const settingTB: ContextProps = reactive({
  minPercent: 20,
  defaultPercent: 40,
  split: "horizontal"
});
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
  handleRowClick,
  dataListDictDetail,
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

const handleDetailTableAction = (action: string) => {
  if (action === "add") {
    openDialog1();
  }
};

const handleRowOperation = (action: string, row: any) => {
  if (action === "edit") {
    openDialog("edit", row);
  } else if (action === "delete") {
    handleDelete(row);
  }
};

const handleDetailRowOperation = (action: string, row: any) => {
  if (action === "edit") {
    openDialog1("edit", row);
  } else if (action === "delete") {
    handleDelete1(row);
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

    <splitpane :splitSet="settingLR">
      <!-- #paneL 表示指定该组件为左侧面板 -->
      <template #paneL>
        <!-- 自定义左侧面板的内容 -->
        <el-scrollbar>
          <div class="dv-a">
            <PureTableBar
              :title="t('pages.system.dict.title')"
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
                  @row-click="handleRowClick"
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
        </el-scrollbar>
      </template>
      <!-- #paneR 表示指定该组件为右侧面板 -->
      <template #paneR>
        <el-scrollbar
          ><div class="dv-b">
            <PureTableBar
              :title="t('pages.system.dict.detailTitle')"
              :columns="columnsDictDetail"
              @refresh="onSearchDictDetail"
            >
              <template #buttons>
                <ReTableActions
                  :actions="detailTableActions"
                  :selectedCount="0"
                  :loading="loading"
                  @action="handleDetailTableAction"
                />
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
                  :data="dataListDictDetail"
                  :columns="dynamicColumns"
                  :pagination="paginationDictDetail"
                  :paginationSmall="size === 'small' ? true : false"
                  showOverflowTooltip
                  default-expand-all
                  :header-cell-style="{
                    background: 'var(--el-fill-color-light)',
                    color: 'var(--el-text-color-primary)'
                  }"
                  @page-size-change="handleSizeChange1"
                  @page-current-change="handleCurrentChange1"
                >
                  <template #operation="{ row }">
                    <ReTableOperation
                      :row="row"
                      :size="size"
                      :operations="detailRowOperations"
                      @operation="handleDetailRowOperation"
                    />
                  </template>
                </pure-table>
              </template>
            </PureTableBar></div
        ></el-scrollbar>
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

.main {
  width: 100%;
  height: calc(110vh - 300px);
}
</style>
