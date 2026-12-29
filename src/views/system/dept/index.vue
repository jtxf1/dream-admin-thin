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
import * as Dept from "@/api/system/dept";
import { message } from "@/utils/message";
import { ElMessageBox } from "element-plus";

defineOptions({
  name: "Dept"
});

const { t } = useI18n();

const handleSelectionChange = val => {
  multipleSelection.value = val;
};

async function deleteAll() {
  ElMessageBox.confirm(
    t("pages.system.dept.messages.deleteSelectedConfirm", {
      count: multipleSelection.value.length
    }),
    t("common.systemTip"),
    {
      confirmButtonText: t("common.ok"),
      cancelButtonText: t("common.cancel"),
      type: "warning",
      dangerouslyUseHTMLString: true,
      draggable: true
    }
  )
    .then(() => {
      Dept.del(multipleSelection.value.map(dept => dept.id));
      message(t("pages.system.dept.messages.deleteSelectedSuccess"), {
        type: "success"
      });
      onSearch();
    })
    .catch(() => {
      onSearch();
    });
}
const exportClick = async () => {
  const response: Blob = await Dept.download(null);
  const a = document.createElement("a");
  const url = window.URL.createObjectURL(response); // 创建媒体流 url ，详细了解可自己查 URL.createObjectURL（推荐 MDN ）

  a.href = url;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.parentNode.removeChild(a);
  window.URL.revokeObjectURL(url); // 删除创建的媒体流 url 对象
  message(t("common.messages.exportSuccess"), {
    type: "success"
  });
};
const tableRef = ref();
const {
  form,
  loading,
  columns,
  dataList,
  multipleSelection,
  onSearch,
  openDialog,
  handleDelete,
  formRef,
  dialogVisible,
  dialogLoading,
  dialogTitle,
  dialogFormInline,
  handleSave
} = useDept();

const searchFields = computed<SearchFormField[]>(() => [
  {
    label: t("pages.system.dept.search.nameLabel"),
    prop: "name",
    type: "input",
    placeholder: t("pages.system.dept.placeholders.name"),
    clearable: true,
    width: "200px"
  },
  {
    label: t("pages.system.dept.search.statusLabel"),
    prop: "enabled",
    type: "select",
    placeholder: t("pages.system.dept.placeholders.status"),
    clearable: true,
    width: "180px",
    options: [
      { label: t("common.enable"), value: true },
      { label: t("common.disable"), value: false }
    ]
  },
  {
    label: "",
    prop: "createTime",
    type: "daterange"
  }
]);

const tableActions = computed<TableAction[]>(() => [
  {
    label: t("pages.system.dept.actions.addDept"),
    type: "primary",
    icon: "ri:add-circle-line",
    action: "add"
  }
]);

const batchActions = computed<BatchAction[]>(() => [
  {
    label: t("pages.system.dept.actions.deleteDept"),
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
      t("pages.system.dept.messages.deleteConfirm", { name: row.name })
  }
]);

const handleTableAction = (action: string) => {
  switch (action) {
    case "add":
      openDialog();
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
      :model="form"
      :loading="loading"
      @search="onSearch"
      @reset="onSearch"
    />

    <PureTableBar :title="t('pages.system.dept.title')" @refresh="onSearch">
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
      <template v-slot="{ size }">
        <pure-table
          :ref="tableRef"
          adaptive
          align-whole="center"
          row-key="id"
          showOverflowTooltip
          stripe
          table-layout="auto"
          :loading="loading"
          :size="size"
          default-expand-all
          :columns="columns"
          :data="dataList"
          :header-cell-style="{
            background: 'var(--el-fill-color-light)',
            color: 'var(--el-text-color-primary)'
          }"
          @selection-change="handleSelectionChange"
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
/* 使用Tailwind工具类替代原有样式 */

/* .search-form 已通过class="search-form bg-bg_color w-[99/100] pl-8 pt-[12px] space-y-3"实现 */
</style>
