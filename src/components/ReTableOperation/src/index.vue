<script setup lang="ts">
import { TableOperationProps, TableOperationEmits } from "./types";
import { useI18n } from "vue-i18n";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";

// size 属性保留以兼容调用方，行操作按钮统一使用 default 尺寸，
// 避免表格密度或不同页面传入不同 size 导致按钮大小不一致
const props = withDefaults(defineProps<TableOperationProps>(), {
  size: "default"
});

const emit = defineEmits<TableOperationEmits>();
const { t } = useI18n();

const handleOperation = (action: string, row: any) => {
  emit("operation", action, row);
};

const isVisible = (operation: any) => {
  if (typeof operation.visible === "function") {
    return operation.visible(props.row);
  }
  return true;
};

const isDisabled = (operation: any) => {
  if (typeof operation.disabled === "function") {
    return operation.disabled(props.row);
  }
  return false;
};

const getConfirmMessage = (operation: any) => {
  if (typeof operation.confirmMessage === "function") {
    return operation.confirmMessage(props.row);
  }
  return t("common.confirmAction", { action: operation.label });
};
</script>

<template>
  <div class="table-button-group justify-center">
    <template v-for="operation in operations" :key="operation.action">
      <el-button
        v-if="isVisible(operation) && !operation.confirm"
        class="reset-margin"
        link
        :type="operation.type"
        size="default"
        :disabled="isDisabled(operation)"
        :icon="operation.icon ? useRenderIcon(operation.icon) : undefined"
        @click="handleOperation(operation.action, row)"
      >
        {{ operation.label }}
      </el-button>
      <el-popconfirm
        v-else-if="isVisible(operation) && operation.confirm"
        :title="getConfirmMessage(operation)"
        @confirm="handleOperation(operation.action, row)"
      >
        <template #reference>
          <el-button
            class="reset-margin"
            link
            :type="operation.type"
            size="default"
            :disabled="isDisabled(operation)"
            :icon="operation.icon ? useRenderIcon(operation.icon) : undefined"
          >
            {{ operation.label }}
          </el-button>
        </template>
      </el-popconfirm>
    </template>
  </div>
</template>

<style scoped lang="scss">
/* 按钮间距统一由 .table-button-group 的 gap 控制（见 src/style/element-plus.scss），
   此处不再为单个按钮设置 margin-right，避免最后一个按钮产生多余空隙 */
</style>
