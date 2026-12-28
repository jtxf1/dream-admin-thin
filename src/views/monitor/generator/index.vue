<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useGenerator, useDetail } from "./hook";
import { PureTableBar } from "@/components/RePureTableBar";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";

import Refresh from "~icons/ep/refresh";

defineOptions({
  name: "Generator"
});

const { t } = useI18n();
const { toDetail } = useDetail();
const formRef = ref();
const {
  form,
  loading,
  columns,
  dataList,
  pagination,
  changeList,
  onSearch,
  resetForm,
  generateCode,
  handleSizeChange,
  handleCurrentChange,
  handleSelectionChange,
  downloadCode,
  syncCode
} = useGenerator();
</script>

<template>
  <div class="main">
    <el-form
      ref="formRef"
      :inline="true"
      :model="form"
      class="search-form bg-bg_color w-[99/100] pl-8 pt-[12px]"
      @submit.prevent
    >
      <el-form-item
        :label="t('pages.monitor.generator.fields.tableName')"
        prop="name"
      >
        <el-input
          v-model="form.name"
          :placeholder="
            t('pages.monitor.generator.search.tableNamePlaceholder')
          "
          clearable
          class="!w-[180px]"
          @keyup.enter="onSearch"
        />
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          :icon="useRenderIcon('ri:search-line')"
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
      :title="t('pages.monitor.generator.title')"
      :columns="columns"
      @refresh="onSearch"
    >
      <template #buttons>
        <el-button
          type="success"
          :icon="useRenderIcon(Refresh)"
          :disabled="changeList.length <= 0"
          @click="syncCode(null)"
        >
          {{ t("pages.monitor.generator.actions.sync") }}
        </el-button>
      </template>
      <template v-slot="{ size, dynamicColumns }">
        <pure-table
          row-key="tableName"
          adaptive
          :adaptiveConfig="{ offsetBottom: 45 }"
          align-whole="center"
          showOverflowTooltip
          table-layout="auto"
          default-expand-all
          stripe
          :loading="loading"
          :size="size"
          :data="dataList"
          :columns="dynamicColumns"
          :pagination="pagination"
          :header-cell-style="{
            background: 'var(--el-fill-color-light)',
            color: 'var(--el-text-color-primary)'
          }"
          @selection-change="handleSelectionChange"
          @page-size-change="handleSizeChange"
          @page-current-change="handleCurrentChange"
        >
          <template #operation="{ row }">
            <div :style="{ width: '100%', 'margin-left': '-15px' }">
              <el-button
                class="reset-margin"
                link
                type="primary"
                :size="size"
                :disabled="!row.previewType"
                @click="
                  toDetail({
                    id: row.tableName,
                    name: 'TabQueryDetail',
                    path: 'queryDetail',
                    title: t('pages.monitor.generator.actions.preview'),
                    apiName: row.remark
                  })
                "
              >
                {{ t("pages.monitor.generator.actions.preview") }}
              </el-button>
              <el-button
                class="reset-margin"
                link
                type="primary"
                :size="size"
                @click="downloadCode(row.tableName)"
              >
                {{ t("pages.monitor.generator.actions.download") }}
              </el-button>
              <el-button
                class="reset-margin"
                link
                type="primary"
                :size="size"
                @click="
                  toDetail({
                    id: row.tableName,
                    name: 'TabQueryPreview',
                    path: 'preview',
                    title: t('pages.monitor.generator.actions.config'),
                    apiName: row.remark
                  })
                "
              >
                {{ t("pages.monitor.generator.actions.config") }}
              </el-button>
              <el-button
                class="reset-margin"
                link
                type="primary"
                :size="size"
                :disabled="!row.previewType"
                @click="generateCode(row.tableName)"
              >
                {{ t("pages.monitor.generator.actions.generate") }}
              </el-button>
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
