<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useStorage } from "./utils/hook";
import { PureTableBar } from "@/components/RePureTableBar";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import datePicker from "@/views/components/date-picker.vue";

import Delete from "~icons/ep/delete";
import EditPen from "~icons/ep/edit-pen";
import Refresh from "~icons/ep/refresh";
import Upload from "~icons/ep/upload-filled";
import Search from "~icons/ep/search";

defineOptions({
  // 定义组件的名称
  name: "ToolLocalStorage"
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
  handleSizeChange,
  handleCurrentChange,
  handleSelectionChange,
  deleteAll,
  exportClick,
  formUpload
} = useStorage();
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
        :label="t('pages.sysTools.storage.search.createDate')"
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
      :title="t('pages.sysTools.storage.title')"
      :columns="columns"
      @refresh="onSearch"
    >
      <template #buttons>
        <el-button
          type="primary"
          :icon="useRenderIcon(Upload)"
          @click="formUpload()"
        >
          {{ t("pages.sysTools.storage.actions.upload") }}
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
          {{ t("pages.sysTools.storage.actions.export") }}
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
          <template #image="{ row, index }">
            <el-image
              v-if="row?.type === '图像' || row?.type === '图片'"
              preview-teleported
              loading="lazy"
              :src="row.path"
              :preview-src-list="dataList.map(v => v.path)"
              :initial-index="index"
              fit="cover"
              class="w-[100px] h-[100px]"
            />
            <el-avatar
              v-if="row?.type !== '图像' && row?.type !== '图片'"
              :icon="useRenderIcon('ep:files')"
            />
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
