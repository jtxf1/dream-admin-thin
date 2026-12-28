<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useDept } from "./utils/hook";
import { PureTableBar } from "@/components/RePureTableBar";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import datePicker from "@/views/components/date-picker.vue";
import * as Dept from "@/api/system/dept";

import Delete from "~icons/ep/delete";
import EditPen from "~icons/ep/edit-pen";
import Refresh from "~icons/ep/refresh";
import AddFill from "~icons/ri/add-circle-line";
import Search from "~icons/ep/search";
import { message } from "@/utils/message";
import { ElMessageBox } from "element-plus";

defineOptions({
  name: "Dept"
});

const { t } = useI18n();

const handleSelectionChange = val => {
  multipleSelection.value = val;
  if (val != null && val.length > 0) {
    value2.value = false;
  } else {
    value2.value = true;
  }
};

async function deleteAll() {
  ElMessageBox.confirm(
    t("pages.system.dept.messages.deleteSelectedConfirm", {
      count: multipleSelection.value.length
    }),
    t("common.systemTip"),
    {
      confirmButtonText: t("common.ok"),
      cancelButtonText: t("common.cancel"),
      type: "warning",
      dangerouslyUseHTMLString: true,
      draggable: true
    }
  )
    .then(() => {
      Dept.del(multipleSelection.value.map(dept => dept.id));
      message(t("pages.system.dept.messages.deleteSelectedSuccess"), {
        type: "success"
      });
      onSearch();
    })
    .catch(() => {
      onSearch();
    });
}
const exportClick = async () => {
  const response: Blob = await Dept.download(null);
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
const formRef = ref();
const tableRef = ref();
const value2 = ref(true);
const {
  form,
  loading,
  columns,
  dataList,
  multipleSelection,
  onSearch,
  resetForm,
  openDialog,
  handleDelete
} = useDept();
</script>

<template>
  <div class="main">
    <el-form
      ref="formRef"
      :inline="true"
      :model="form"
      class="search-form bg-bg_color w-[99/100] pl-8 pt-[12px]"
    >
      <el-form-item
        :label="t('pages.system.dept.search.nameLabel')"
        prop="name"
      >
        <el-input
          v-model="form.name"
          :placeholder="t('pages.system.dept.placeholders.name')"
          clearable
          class="!w-[200px]"
        />
      </el-form-item>
      <el-form-item
        :label="t('pages.system.dept.search.statusLabel')"
        prop="status"
      >
        <el-select
          v-model="form.enabled"
          :placeholder="t('pages.system.dept.placeholders.status')"
          clearable
          class="!w-[180px]"
        >
          <el-option :label="t('common.enable')" :value="true" />
          <el-option :label="t('common.disable')" :value="false" />
        </el-select>
      </el-form-item>
      <el-form-item label="" prop="createTime">
        <datePicker v-model="form.createTime" />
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

    <PureTableBar :title="t('pages.system.dept.title')" @refresh="onSearch">
      <template #buttons>
        <el-button
          type="primary"
          :icon="useRenderIcon(AddFill)"
          @click="openDialog()"
        >
          {{ t("pages.system.dept.actions.addDept") }}
        </el-button>
        <el-button
          type="danger"
          :disabled="value2"
          :icon="useRenderIcon(Delete)"
          @click="deleteAll()"
        >
          {{ t("pages.system.dept.actions.deleteDept") }}
        </el-button>
        <el-button
          type="success"
          :icon="useRenderIcon('solar:upload-bold')"
          @click="exportClick()"
        >
          {{ t("common.export") }}
        </el-button>
      </template>
      <template v-slot="{ size }">
        <pure-table
          :ref="tableRef"
          adaptive
          align-whole="center"
          row-key="id"
          showOverflowTooltip
          stripe
          table-layout="auto"
          :loading="loading"
          :size="size"
          default-expand-all
          :columns="columns"
          :data="dataList"
          :header-cell-style="{
            background: 'var(--el-fill-color-light)',
            color: 'var(--el-text-color-primary)'
          }"
          @selection-change="handleSelectionChange"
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
                t('pages.system.dept.messages.deleteConfirm', {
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
</template>

<style lang="scss" scoped>
/* 使用Tailwind工具类替代原有样式 */

/* .search-form 已通过class="search-form bg-bg_color w-[99/100] pl-8 pt-[12px] space-y-3"实现 */
</style>
