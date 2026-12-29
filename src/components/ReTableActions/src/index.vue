<script setup lang="ts">
import { TableActionsProps, TableActionsEmits } from "./types";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import { isActionDisabled as checkActionDisabled } from "@/utils/actionHelpers";

const props = withDefaults(defineProps<TableActionsProps>(), {
  loading: false
});

const emit = defineEmits<TableActionsEmits>();

const handleAction = (action: string) => {
  emit("action", action);
};

const isDisabled = (action: any) =>
  checkActionDisabled(action, props.selectedCount);
</script>

<template>
  <div class="table-button-group">
    <el-button
      v-for="action in actions"
      :key="action.action"
      :type="action.type"
      :icon="action.icon ? useRenderIcon(action.icon) : undefined"
      :disabled="isDisabled(action)"
      :loading="loading"
      size="default"
      @click="handleAction(action.action)"
    >
      {{ action.label }}
    </el-button>
  </div>
</template>

<style scoped lang="scss">
/* 使用Tailwind工具类替代原有样式 */

/* 按钮样式已通过Element Plus默认样式实现 */
</style>
