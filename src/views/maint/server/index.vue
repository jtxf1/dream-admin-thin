<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useServer } from "./utils/hook";
import { PureTableBar } from "@/components/RePureTableBar";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import datePicker from "@/views/components/date-picker.vue";

import Delete from "~icons/ep/delete";
import EditPen from "~icons/ep/edit-pen";
import Refresh from "~icons/ep/refresh";
import AddFill from "~icons/ri/add-circle-line";
import Search from "~icons/ep/search";

defineOptions({
  // 定义组件的名称
  name: "MntServer"
});
const { t } = useI18n();
const formRef = ref();
const tableRef = ref();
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
  exportClick
} = useServer();
</script>

<template>
  <div class="main">
    <el-form
      ref="formRef"
      :inline="true"
      :model="formQuery"
      class="search-form bg-bg_color w-[99/100] pl-8 pt-[12px]"
    >
      <el-form-item :label="t('pages.maint.server.search.name')" prop="blurry">
        <el-input
          v-model="formQuery.blurry"
          :placeholder="t('pages.maint.server.fields.namePlaceholder')"
          clearable
          class="!w-[200px]"
        />
      </el-form-item>
      <el-form-item
        :label="t('pages.maint.server.search.createTime')"
        prop="createTime"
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
      :title="t('pages.maint.server.title')"
      :columns="columns"
      @refresh="onSearch"
    >
      <template #buttons>
        <el-button
          type="primary"
          :icon="useRenderIcon(AddFill)"
          @click="openDialog()"
        >
          {{ t("common.add") }}
        </el-button>
        <el-button
          type="success"
          :disabled="multipleSelection.length !== 1"
          :icon="useRenderIcon(EditPen)"
          @click="openDialog('edit', multipleSelection[0])"
        >
          {{ t("common.edit") }}
        </el-button>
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
          {{ t("pages.maint.server.actions.export") }}
        </el-button>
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
          @selection-change="handleSelectionChange"
          @page-size-change="handleSizeChange"
          @page-current-change="handleCurrentChange"
        >
          <template #operation="{ row }">
            <el-button
              class="reset-margin"
              link
              type="primary"
              :size="size"
              :icon="useRenderIcon(EditPen)"
              @click="openDialog('edit', row)"
            >
              {{ t("common.edit") }}
            </el-button>
            <el-popconfirm
              :title="
                t('pages.maint.server.messages.deleteConfirm', {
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
