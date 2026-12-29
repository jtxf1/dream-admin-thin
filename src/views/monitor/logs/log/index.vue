<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useLog } from "./hook";
import { getPickerShortcuts } from "../../utils";
import { message } from "@/utils/message";
import { PureTableBar } from "@/components/RePureTableBar";
import { ReSearchForm } from "@/components/ReSearchForm";
import { ReTableActions } from "@/components/ReTableActions";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { TableAction } from "@/components/ReTableActions/src/types";
import { download } from "@/api/monitor/log";

import Delete from "~icons/ep/delete";

defineOptions({
  name: "LoginLog"
});

const { t } = useI18n();

const exportClick = async () => {
  const response: Blob = await download(null);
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
  pagination,
  selectedNum,
  onSearch,
  clearAll,
  handleSizeChange,
  handleCurrentChange,
  handleSelectionChange
} = useLog(tableRef);

const searchFields = computed<SearchFormField[]>(() => [
  {
    label: t("pages.monitor.log.fields.username"),
    prop: "blurry",
    type: "input",
    placeholder: t("pages.monitor.log.search.usernamePlaceholder"),
    clearable: true,
    width: "150px"
  },
  {
    label: t("pages.monitor.log.fields.logType"),
    prop: "logType",
    type: "select",
    placeholder: t("common.selectPlaceholder"),
    clearable: true,
    width: "150px",
    options: [
      { label: t("common.success"), value: "INFO" },
      { label: t("common.failed"), value: "ERROR" }
    ]
  },
  {
    label: t("pages.monitor.log.fields.operationTime"),
    prop: "createTime",
    type: "custom"
  }
]);

const tableActions = computed<TableAction[]>(() => [
  {
    label: t("common.export"),
    type: "success",
    icon: "solar:upload-bold",
    action: "export"
  }
]);

const handleTableAction = (action: string) => {
  if (action === "export") {
    exportClick();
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
    >
      <template #field-createTime="{ model }">
        <el-date-picker
          v-model="model.createTime"
          :shortcuts="getPickerShortcuts()"
          type="datetimerange"
          :range-separator="t('pages.monitor.log.search.to')"
          :start-placeholder="
            t('pages.monitor.log.search.startTimePlaceholder')
          "
          :end-placeholder="t('pages.monitor.log.search.endTimePlaceholder')"
        />
      </template>
    </ReSearchForm>

    <PureTableBar
      :title="t('pages.monitor.log.title')"
      :columns="columns"
      @refresh="onSearch"
    >
      <template #buttons>
        <div class="mr-3">
          <el-popconfirm
            :title="t('pages.monitor.log.messages.clearConfirm')"
            @confirm="clearAll"
          >
            <template #reference>
              <el-button type="danger" :icon="useRenderIcon(Delete)">
                {{ t("pages.monitor.log.actions.clearLog") }}
              </el-button>
            </template>
          </el-popconfirm>
        </div>
        <ReTableActions
          :actions="tableActions"
          :selectedCount="0"
          :loading="loading"
          @action="handleTableAction"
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
          <template #expand="{ row }">
            <div class="m-4">
              <p class="mb-2">
                {{
                  t("pages.monitor.log.expand.requestMethod", {
                    method: row.method
                  })
                }}
              </p>
              <p class="mb-4">
                {{
                  t("pages.monitor.log.expand.requestParams", {
                    params: row.params
                  })
                }}
              </p>
            </div>
          </template>
        </pure-table>
      </template>
    </PureTableBar>
  </div>
</template>

<style scoped lang="scss">
:deep(.el-dropdown-menu__item i) {
  margin: 0;
}

.main-content {
  margin: 24px 24px 0 !important;
}

.search-form {
  :deep(.el-form-item) {
    margin-bottom: 12px;
  }
}
</style>
