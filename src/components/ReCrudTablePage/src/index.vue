<script setup lang="ts">
import { computed, ref, useSlots } from "vue";
import { PureTableBar } from "@/components/RePureTableBar";
import { ReSearchForm } from "@/components/ReSearchForm";
import { ReTableActions } from "@/components/ReTableActions";
import { ReBatchActions } from "@/components/ReBatchActions";
import { ReExport } from "@/components/ReExport";
import { ReTableOperation } from "@/components/ReTableOperation";
import type { IReCrudTablePageEmits, IReCrudTablePageProps } from "./types";
import { TABLE_ADAPTIVE_OFFSET_BOTTOM } from "@/config/constants";

defineOptions({
  name: "ReCrudTablePage"
});

const props = withDefaults(defineProps<IReCrudTablePageProps>(), {
  searchFields: () => [],
  tableProps: () => ({}),
  showSearch: true,
  showPagination: true,
  showExport: true,
  showTableActions: true,
  showBatchActions: true,
  isExpandAll: true,
  showExpand: false,
  selectedCount: 0
});
const emit = defineEmits<IReCrudTablePageEmits>();
const slots = useSlots();
const tableRef = ref();

const tableBindings = computed(() => ({
  rowKey: "id",
  alignWhole: "center",
  tableLayout: "auto" as const,
  stripe: true,
  adaptive: true,
  adaptiveConfig: { offsetBottom: TABLE_ADAPTIVE_OFFSET_BOTTOM },
  showOverflowTooltip: true,
  // 单元格文本溢出时以省略号截断，悬停由表格气泡展示完整文本；
  // 限制气泡最大宽度并允许换行，避免超长文本在窄屏下横向溢出
  tooltipOptions: {
    placement: "top" as const,
    showAfter: 0,
    popperClass: "table-cell-tooltip"
  },
  headerCellStyle: {
    background: "var(--el-fill-color-light)",
    color: "var(--el-text-color-primary)"
  },
  ...props.tableProps
}));

const searchSlots = computed(() =>
  Object.fromEntries(
    Object.entries(slots).filter(
      ([name]) => name === "actions" || name.startsWith("field-")
    )
  )
);

const tableSlots = computed(() =>
  Object.fromEntries(
    Object.entries(slots).filter(
      ([name]) =>
        name !== "buttons" &&
        name !== "operation" &&
        name !== "actions" &&
        !name.startsWith("field-")
    )
  )
);

function onFullscreen(isFullscreen: boolean) {
  tableRef.value?.setAdaptive?.();
  emit("fullscreen", isFullscreen);
}

defineExpose({ tableRef });
</script>

<template>
  <div class="main">
    <ReSearchForm
      v-if="props.showSearch"
      :fields="props.searchFields"
      :model="props.searchModel"
      :loading="props.loading"
      @search="emit('search')"
      @reset="emit('reset')"
    >
      <template
        v-for="(_, name) in searchSlots"
        :key="name"
        #[name]="slotProps"
      >
        <slot :name="name" v-bind="slotProps" />
      </template>
    </ReSearchForm>

    <PureTableBar
      :title="props.title"
      :columns="props.columns"
      :isExpandAll="props.isExpandAll"
      :tableRef="props.showExpand ? tableRef?.getTableRef?.() : undefined"
      @refresh="emit('refresh')"
      @fullscreen="onFullscreen"
    >
      <template #buttons>
        <ReTableActions
          v-if="props.showTableActions && props.tableActions?.length"
          :actions="props.tableActions"
          :selectedCount="props.selectedCount"
          :loading="props.loading"
          @action="action => emit('table-action', action)"
        />
        <ReBatchActions
          v-if="props.showBatchActions && props.batchActions?.length"
          :actions="props.batchActions"
          :selectedCount="props.selectedCount"
          @batchAction="action => emit('batch-action', action)"
        />
        <slot name="buttons" />
        <ReExport
          v-if="props.showExport"
          :loading="props.loading"
          @export="format => emit('export', format)"
        />
      </template>
      <template v-slot="{ size, dynamicColumns }">
        <pure-table
          ref="tableRef"
          v-bind="tableBindings"
          :loading="props.loading"
          :size="size"
          :data="props.data"
          :columns="dynamicColumns"
          :pagination="props.showPagination ? props.pagination : undefined"
          :paginationSmall="size === 'small'"
          @selection-change="rows => emit('selection-change', rows)"
          @page-size-change="value => emit('page-size-change', value)"
          @page-current-change="value => emit('page-current-change', value)"
          @current-change="row => emit('current-change', row)"
        >
          <template #operation="{ row }">
            <ReTableOperation
              v-if="props.rowOperations?.length"
              :row="row"
              :size="size"
              :operations="props.rowOperations"
              @operation="
                (action, operationRow) =>
                  emit('row-operation', action, operationRow)
              "
            />
          </template>
          <template
            v-for="(_, name) in tableSlots"
            :key="name"
            #[name]="slotProps"
          >
            <slot :name="name" v-bind="slotProps" />
          </template>
        </pure-table>
      </template>
    </PureTableBar>
  </div>
</template>
