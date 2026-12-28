<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useHistory } from "./utils/hook";
import type { FormProps } from "./utils/types";
import { PureTableBar } from "@/components/RePureTableBar";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import datePicker from "@/views/components/date-picker.vue";

import Delete from "~icons/ep/delete";
import Refresh from "~icons/ep/refresh";
import Search from "~icons/ep/search";

const props = withDefaults(defineProps<FormProps>(), {
  formInline: () => ({
    id: ""
  })
});

defineOptions({
  // 定义组件的名称
  name: "MntDeployHistory"
});
const { t } = useI18n();
const formRef = ref();
const tableRef = ref();
const rowRef = ref();
const newFormInline = ref(props.formInline);
const {
  formQuery,
  loading,
  columns,
  dataList,
  multipleSelection,
  pagination,
  onSearch,
  resetForm,
  handleDelete,
  handleSizeChange,
  handleCurrentChange,
  handleSelectionChange,
  deleteAll,
  exportClick
} = useHistory(newFormInline);

const handleCurrentChange2 = (row?: any) => {
  rowRef.value = row;
};
function getRef() {
  return rowRef.value;
}
defineExpose({ getRef });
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
        :label="t('pages.maint.history.search.deployDate')"
        prop="deployDate"
      >
        <datePicker v-model="formQuery.createTime" />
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
        <el-button :icon="useRenderIcon(Refresh)" @click="resetForm(formRef)">
          {{ t("common.reset") }}
        </el-button>
      </el-form-item>
    </el-form>

    <PureTableBar
      :title="t('pages.maint.history.title')"
      :columns="columns"
      @refresh="onSearch"
    >
      <template #buttons>
        <div v-if="formInline?.id === null || formInline?.id === ''">
          <el-button
            type="danger"
            :disabled="multipleSelection.length <= 0"
            :icon="useRenderIcon(Delete)"
            @click="deleteAll()"
          >
            {{ t("common.delete") }}
          </el-button>
          <el-button
            type="warning"
            :icon="useRenderIcon('solar:upload-bold')"
            @click="exportClick()"
          >
            {{ t("pages.maint.history.actions.export") }}
          </el-button>
        </div>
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
          highlight-current-row
          @selection-change="handleSelectionChange"
          @page-size-change="handleSizeChange"
          @page-current-change="handleCurrentChange"
          @current-change="handleCurrentChange2"
        >
          <template #operation="{ row }">
            <el-popconfirm
              :title="
                t('pages.maint.history.messages.deleteConfirm', {
                  name: row.name
                })
              "
              @confirm="handleDelete(row)"
            >
              <template #reference>
                <el-button
                  class="reset-margin"
                  link
                  type="danger"
                  :size="size"
                  :icon="useRenderIcon(Delete)"
                >
                  {{ t("common.delete") }}
                </el-button>
              </template>
            </el-popconfirm>
          </template>
        </pure-table>
      </template>
    </PureTableBar>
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
</style>
