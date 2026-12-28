<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useDept } from "./utils/hookLogs";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import datePicker from "@/views/components/date-picker.vue";

import Refresh from "~icons/ep/refresh";
import Search from "~icons/ep/search";

defineOptions({
  // 定义组件的名称
  name: "JobsLogs"
});
const { t } = useI18n();
const formRef = ref();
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
} = useDept();
</script>

<template>
  <div class="main">
    <el-form
      ref="formRef"
      :inline="true"
      :model="formQuery"
      class="search-form bg-bg_color w-[99/100] pl-8 pt-[12px]"
    >
      <el-form-item
        :label="t('pages.system.jobs.search.jobName')"
        prop="jobName"
      >
        <el-input
          v-model="formQuery.jobName"
          :placeholder="t('pages.system.jobs.placeholders.jobName')"
          clearable
          class="!w-[200px]"
        />
      </el-form-item>
      <el-form-item
        :label="t('pages.system.jobs.search.createDate')"
        prop="createTime"
      >
        <datePicker v-model="formQuery.createTime" />
      </el-form-item>
      <el-form-item
        :label="t('pages.system.jobs.search.logType')"
        prop="isSuccess"
      >
        <el-select
          v-model="formQuery.isSuccess"
          :placeholder="t('common.selectPlaceholder')"
          clearable
          class="!w-[150px]"
        >
          <el-option :label="t('common.success')" value="true" />
          <el-option :label="t('common.failed')" value="false" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          :icon="useRenderIcon(Search)"
          :loading="loading"
          @click="onSearch"
        >
          {{ t("common.search") }}
        </el-button>
        <el-button :icon="useRenderIcon(Refresh)" @click="exportClick()">
          {{ t("pages.system.jobs.actions.export") }}
        </el-button>
      </el-form-item>
    </el-form>
    <pure-table
      ref="tableRef"
      row-key="id"
      align-whole="center"
      table-layout="auto"
      :loading="loading"
      stripe
      adaptive
      :adaptiveConfig="{ offsetBottom: 108 }"
      :data="dataList"
      :columns="columns"
      :pagination="pagination"
      showOverflowTooltip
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

<style lang="scss" scoped>
/* 使用Tailwind工具类替代原有样式 */

/* :deep(.el-dropdown-menu__item i) 已通过在i元素上添加class="m-0"实现 */

/* .search-form 已通过class="search-form bg-bg_color w-[99/100] pl-8 pt-[12px] space-y-3"实现 */
</style>
