<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useJobLogs } from "./utils/hookLogs";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import { ReSearchForm } from "@/components/ReSearchForm";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import { TABLE_ADAPTIVE_OFFSET_BOTTOM } from "@/config/constants";

import Refresh from "~icons/ep/refresh";

defineOptions({
  // 定义组件的名称
  name: "JobsLogs"
});
const { t } = useI18n();
const tableRef = ref();
const {
  formQuery,
  loading,
  columns,
  dataList,
  pagination,
  /** 搜索 */
  onSearch,
  /** 分页大小 */
  handleSizeChange,
  /** 第几页 */
  handleCurrentChange,
  /** 导出 */
  exportClick
} = useJobLogs();

const searchFields = computed<SearchFormField[]>(() => [
  {
    label: t("pages.system.jobs.search.jobName"),
    prop: "jobName",
    type: "input",
    placeholder: t("pages.system.jobs.placeholders.jobName"),
    clearable: true,
    width: "200px"
  },
  {
    label: t("pages.system.jobs.search.createDate"),
    prop: "createTime",
    type: "date"
  },
  {
    label: t("pages.system.jobs.search.logType"),
    prop: "isSuccess",
    type: "select",
    placeholder: t("common.selectPlaceholder"),
    clearable: true,
    width: "150px",
    options: [
      { label: t("common.success"), value: "true" },
      { label: t("common.failed"), value: "false" }
    ]
  }
]);
</script>

<template>
  <div class="main">
    <ReSearchForm
      :fields="searchFields"
      :model="formQuery"
      :loading="loading"
      :show-reset="false"
      @search="onSearch"
    >
      <template #actions>
        <el-button
          size="default"
          :icon="useRenderIcon(Refresh)"
          @click="exportClick()"
        >
          {{ t("pages.system.jobs.actions.export") }}
        </el-button>
      </template>
    </ReSearchForm>
    <pure-table
      ref="tableRef"
      row-key="id"
      align-whole="center"
      table-layout="auto"
      :loading="loading"
      stripe
      adaptive
      :adaptiveConfig="{ offsetBottom: TABLE_ADAPTIVE_OFFSET_BOTTOM }"
      :data="dataList"
      :columns="columns"
      :pagination="pagination"
      showOverflowTooltip
      :tooltip-options="{
        placement: 'top',
        showAfter: 0,
        popperClass: 'table-cell-tooltip'
      }"
      default-expand-all
      :header-cell-style="{
        background: 'var(--el-fill-color-light)',
        color: 'var(--el-text-color-primary)'
      }"
      @page-size-change="handleSizeChange"
      @page-current-change="handleCurrentChange"
    />
  </div>
</template>
