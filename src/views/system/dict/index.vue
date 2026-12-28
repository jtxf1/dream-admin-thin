<script setup lang="ts">
import { ref, reactive } from "vue";
import { useI18n } from "vue-i18n";
import { useDept } from "./utils/hook";
import { PureTableBar } from "@/components/RePureTableBar";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import splitpane, { ContextProps } from "@/components/ReSplitPane";

import Delete from "~icons/ep/delete";
import EditPen from "~icons/ep/edit-pen";
import Refresh from "~icons/ep/refresh";
import AddFill from "~icons/ri/add-circle-line";
import Search from "~icons/ep/search";

defineOptions({
  // 定义组件的名称
  name: "Dict"
});
const { t } = useI18n();
const formRef = ref();
const tableRef = ref();

const settingLR: ContextProps = reactive({
  minPercent: 20,
  defaultPercent: 40,
  split: "vertical"
});

const settingTB: ContextProps = reactive({
  minPercent: 20,
  defaultPercent: 40,
  split: "horizontal"
});
const {
  formQuery,
  loading,
  columns,
  dataList,
  multipleSelection,
  pagination,
  dictsDetails,
  onSearch,
  resetForm,
  openDialog,
  handleDelete,
  handleSizeChange,
  handleCurrentChange,
  handleSelectionChange,
  deleteAll,
  exportClick,
  handleRowClick,
  dataListDictDetail,
  paginationDictDetail,
  columnsDictDetail,
  onSearchDictDetail,
  handleSizeChange1,
  handleCurrentChange1,
  openDialog1,
  handleDelete1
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
      <el-form-item :label="t('pages.system.dict.search.name')" prop="blurry">
        <el-input
          v-model="formQuery.blurry"
          :placeholder="t('pages.system.dict.placeholders.name')"
          clearable
          class="!w-[200px]"
        />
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

    <splitpane :splitSet="settingLR">
      <!-- #paneL 表示指定该组件为左侧面板 -->
      <template #paneL>
        <!-- 自定义左侧面板的内容 -->
        <el-scrollbar>
          <div class="dv-a">
            <PureTableBar
              :title="t('pages.system.dict.title')"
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
                  {{ t("pages.system.dict.actions.export") }}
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
                  adaptive
                  stripe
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
                  @row-click="handleRowClick"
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
                        t('pages.system.dict.messages.deleteConfirm', {
                          name: row.name
                        })
                      "
                      @confirm="handleDelete(row)"
                    >
                      <template #reference>
                        <el-button
                          class="reset-margin"
                          link
                          type="primary"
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
        </el-scrollbar>
      </template>
      <!-- #paneR 表示指定该组件为右侧面板 -->
      <template #paneR>
        <el-scrollbar
          ><div class="dv-b">
            <PureTableBar
              :title="t('pages.system.dict.detailTitle')"
              :columns="columnsDictDetail"
              @refresh="onSearchDictDetail"
            >
              <template #buttons>
                <el-button
                  type="primary"
                  :icon="useRenderIcon(AddFill)"
                  @click="openDialog1()"
                >
                  {{ t("common.add") }}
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
                  adaptive
                  stripe
                  :adaptiveConfig="{ offsetBottom: 108 }"
                  :data="dataListDictDetail"
                  :columns="dynamicColumns"
                  :pagination="paginationDictDetail"
                  :paginationSmall="size === 'small' ? true : false"
                  showOverflowTooltip
                  default-expand-all
                  :header-cell-style="{
                    background: 'var(--el-fill-color-light)',
                    color: 'var(--el-text-color-primary)'
                  }"
                  @page-size-change="handleSizeChange1"
                  @page-current-change="handleCurrentChange1"
                >
                  <template #operation="{ row }">
                    <el-button
                      class="reset-margin"
                      link
                      type="primary"
                      :size="size"
                      :icon="useRenderIcon(EditPen)"
                      @click="openDialog1('edit', row)"
                    >
                      {{ t("common.edit") }}
                    </el-button>
                    <el-popconfirm
                      :title="
                        t('pages.system.dict.messages.deleteDetailConfirm', {
                          name: row.label
                        })
                      "
                      @confirm="handleDelete1(row)"
                    >
                      <template #reference>
                        <el-button
                          class="reset-margin"
                          link
                          type="primary"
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
          </div></el-scrollbar
        >
      </template>
    </splitpane>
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

.main {
  width: 100%;
  height: calc(110vh - 300px);
}
</style>
