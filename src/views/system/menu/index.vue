<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useTableActionHandlers } from "@/hooks/useTableActionHandlers";
import { useMenu } from "./utils/hook";
import { transformI18n } from "@/plugins/i18n";
import { ReCrudTablePage } from "@/components/ReCrudTablePage";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { TableAction } from "@/components/ReTableActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";

defineOptions({
  name: "SystemMenu"
});

const { t } = useI18n();
const {
  formQuery,
  loading,
  columns,
  dataList,
  pagination,
  onSearch,
  resetForm,
  openDialog,
  exportClick,
  handleDelete,
  handleSelectionChange
} = useMenu();

const searchFields = computed<SearchFormField[]>(() => [
  {
    label: t("pages.system.menu.search.titleLabel"),
    prop: "title",
    type: "input",
    placeholder: t("pages.system.menu.placeholders.menuName"),
    clearable: true,
    width: "180px"
  },
  {
    label: "",
    prop: "createTime",
    type: "daterange"
  }
]);

const tableActions = computed<TableAction[]>(() => [
  {
    label: t("pages.system.menu.actions.addMenu"),
    type: "primary",
    icon: "ri:add-circle-line",
    action: "add",
    disabled: () => false
  }
]);

const rowOperations = computed<TableOperation[]>(() => [
  {
    label: t("pages.system.menu.actions.modify"),
    type: "primary",
    icon: "ep:edit-pen",
    action: "edit",
    visible: () => true
  },
  {
    label: t("common.add"),
    type: "primary",
    icon: "ri:add-circle-line",
    action: "addChild",
    visible: row => row.menuType !== 3
  },
  {
    label: t("common.delete"),
    type: "danger",
    icon: "ep:delete",
    action: "delete",
    visible: () => true,
    confirm: true,
    confirmMessage: row =>
      row?.children?.length > 0
        ? t("pages.system.menu.messages.deleteConfirmWithChildren", {
            name: transformI18n(row.title)
          })
        : t("pages.system.menu.messages.deleteConfirm", {
            name: transformI18n(row.title)
          })
  }
]);

const { handleAction: handleTableAction } = useTableActionHandlers({
  add: () => openDialog(),
  export: () => exportClick()
});

const { handleAction: handleRowOperation } = useTableActionHandlers<any>({
  edit: row => openDialog("edit", row),
  addChild: row => openDialog("add", { parentId: row.id } as any),
  delete: row => handleDelete(row)
});
</script>

<template>
  <ReCrudTablePage
    :title="t('pages.system.menu.title')"
    :search-fields="searchFields"
    :search-model="formQuery"
    :loading="loading"
    :columns="columns"
    :data="dataList"
    :pagination="pagination"
    :show-pagination="false"
    :is-expand-all="false"
    :show-expand="true"
    :table-actions="tableActions"
    :row-operations="rowOperations"
    :table-props="{ adaptiveConfig: { offsetBottom: 45 } }"
    @search="onSearch"
    @reset="resetForm()"
    @refresh="onSearch"
    @table-action="handleTableAction"
    @row-operation="handleRowOperation"
    @selection-change="handleSelectionChange"
    @export="exportClick"
  />
</template>

<style lang="scss" scoped>
/* 使用Tailwind工具类替代原有样式 */

/* .search-form 已通过class="search-form bg-bg_color w-full pl-8 pt-[12px] space-y-3 overflow-auto"实现 */
</style>
