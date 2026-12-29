<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { IReDatePickerEmits, IReDatePickerProps } from "./types";

defineOptions({
  name: "ReDatePicker",
  inheritAttrs: false
});

const props = withDefaults(defineProps<IReDatePickerProps>(), {
  type: "datetimerange",
  valueFormat: "YYYY-MM-DD h:m:s",
  rangeSeparator: "-"
});
const emit = defineEmits<IReDatePickerEmits>();
const { t } = useI18n();

const ONE_DAY = 24 * 60 * 60 * 1000;

const defaultShortcuts = computed(() => [
  {
    text: t("components.datePicker.lastWeek"),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 7 * ONE_DAY);
      return [start, end];
    }
  },
  {
    text: t("components.datePicker.lastMonth"),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 30 * ONE_DAY);
      return [start, end];
    }
  },
  {
    text: t("components.datePicker.last3Months"),
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 90 * ONE_DAY);
      return [start, end];
    }
  }
]);

const model = computed({
  get: () => props.modelValue ?? props.createTime ?? "",
  set: (value: any) => {
    emit("update:modelValue", value);
    emit("update:createTime", value);
  }
});

const startPlaceholder = computed(
  () => props.startPlaceholder ?? t("components.datePicker.startTime")
);
const endPlaceholder = computed(
  () => props.endPlaceholder ?? t("components.datePicker.endTime")
);
</script>

<template>
  <el-date-picker
    v-bind="$attrs"
    v-model="model"
    :type="props.type"
    :shortcuts="props.shortcuts ?? defaultShortcuts"
    :range-separator="props.rangeSeparator"
    :start-placeholder="startPlaceholder"
    :end-placeholder="endPlaceholder"
    :value-format="props.valueFormat"
    :style="props.width ? { width: props.width } : undefined"
  />
</template>
