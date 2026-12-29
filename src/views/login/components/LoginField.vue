<script setup lang="ts">
import Motion from "../utils/motion";

withDefaults(
  defineProps<{
    /** 入场动画延迟（毫秒），与 Motion 组件默认值一致 */
    delay?: number;
    /** 表单校验字段名 */
    prop?: string;
  }>(),
  { delay: 50 }
);
</script>

<template>
  <Motion :delay="delay">
    <el-form-item :prop="prop">
      <slot />
    </el-form-item>
  </Motion>
</template>
