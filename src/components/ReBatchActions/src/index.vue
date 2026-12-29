<script setup lang="ts">
import { BatchActionsProps, BatchActionsEmits } from "./types";
import { useI18n } from "vue-i18n";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import {
  isActionDisabled as checkActionDisabled,
  resolveConfirmMessage
} from "@/utils/actionHelpers";

const props = defineProps<BatchActionsProps>();
const emit = defineEmits<BatchActionsEmits>();
const { t } = useI18n();

const handleBatchAction = (action: string) => {
  emit("batchAction", action);
};

const isDisabled = (action: any) =>
  checkActionDisabled(action, props.selectedCount);

const getConfirmMessage = (action: any) =>
  resolveConfirmMessage(action, props.selectedCount, t);
</script>

<template>
  <div class="table-button-group">
    <template v-for="action in actions" :key="action.action">
      <el-button
        v-if="!action.confirm"
        :type="action.type"
        :icon="action.icon ? useRenderIcon(action.icon) : undefined"
        :disabled="isDisabled(action)"
        size="default"
        @click="handleBatchAction(action.action)"
      >
        {{ action.label }}
      </el-button>
      <el-popconfirm
        v-else
        :title="getConfirmMessage(action)"
        @confirm="handleBatchAction(action.action)"
      >
        <template #reference>
          <el-button
            :type="action.type"
            :icon="action.icon ? useRenderIcon(action.icon) : undefined"
            :disabled="isDisabled(action)"
            size="default"
          >
            {{ action.label }}
          </el-button>
        </template>
      </el-popconfirm>
    </template>
  </div>
</template>

<style scoped lang="scss">
/* 使用Tailwind工具类替代原有样式 */

/* 按钮样式已通过Element Plus默认样式实现 */
</style>
