<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useSql } from "./hook";
import { ReCrudTablePage } from "@/components/ReCrudTablePage";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";

defineOptions({
  // 定义组件的名称
  name: "SlowLog"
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
  handleSizeChange,
  handleCurrentChange
} = useSql();

const searchFields: SearchFormField[] = [];
</script>

<template>
  <ReCrudTablePage
    :title="t('pages.monitor.showSql.title')"
    :search-fields="searchFields"
    :search-model="formQuery"
    :loading="loading"
    :columns="columns"
    :data="dataList"
    :pagination="pagination"
    :show-export="false"
    :table-props="{ 'default-expand-all': true }"
    @search="onSearch"
    @reset="resetForm()"
    @refresh="onSearch"
    @page-size-change="handleSizeChange"
    @page-current-change="handleCurrentChange"
  />
</template>
