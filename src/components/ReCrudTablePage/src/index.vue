<script setup lang="ts">
import { computed, ref, useSlots } from "vue";
import { PureTableBar } from "@/components/RePureTableBar";
import { ReSearchForm } from "@/components/ReSearchForm";
import { ReTableActions } from "@/components/ReTableActions";
import { ReBatchActions } from "@/components/ReBatchActions";
import { ReExport } from "@/components/ReExport";
import { ReTableOperation } from "@/components/ReTableOperation";
import type { IReCrudTablePageEmits, IReCrudTablePageProps } from "./types";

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
  adaptiveConfig: { offsetBottom: 108 },
  showOverflowTooltip: true,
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
