<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useLog } from "./hook";
import { getPickerShortcuts } from "../../utils";
import { ReCrudTablePage } from "@/components/ReCrudTablePage";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";

import Delete from "~icons/ep/delete";

defineOptions({
  name: "LoginLog"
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
  handleCurrentChange,
  clearAll,
  exportClick
} = useLog();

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
</script>

<template>
  <ReCrudTablePage
    :title="t('pages.monitor.log.title')"
    :search-fields="searchFields"
    :search-model="formQuery"
    :loading="loading"
    :columns="columns"
    :data="dataList"
    :pagination="pagination"
    :table-props="{ showOverflowTooltip: false }"
    @search="onSearch"
    @reset="resetForm()"
    @refresh="onSearch"
    @page-size-change="handleSizeChange"
    @page-current-change="handleCurrentChange"
    @export="exportClick"
  >
    <template #field-createTime="{ model }">
      <el-date-picker
        v-model="model.createTime"
        :shortcuts="getPickerShortcuts()"
        type="datetimerange"
        :range-separator="t('pages.monitor.log.search.to')"
        :start-placeholder="t('pages.monitor.log.search.startTimePlaceholder')"
        :end-placeholder="t('pages.monitor.log.search.endTimePlaceholder')"
      />
    </template>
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
    </template>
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
  </ReCrudTablePage>
</template>
