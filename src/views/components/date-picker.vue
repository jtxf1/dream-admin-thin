<script setup lang="ts">
import ReDatePicker from "@/components/ReDatePicker/src/index.vue";

defineOptions({
  name: "DatePicker",
  inheritAttrs: false
});
</script>

<template>
  <ReDatePicker v-bind="$attrs" />
</template>
