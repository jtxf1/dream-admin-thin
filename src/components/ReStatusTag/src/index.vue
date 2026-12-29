<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { IStatusTagOption, IStatusTagProps } from "./types";
import { resolveStatusTag } from "./utils";

defineOptions({
  name: "ReStatusTag"
});

const props = withDefaults(defineProps<IStatusTagProps>(), {
  type: "info",
  effect: "light",
  disableTransitions: true
});

const { t } = useI18n();

const resolvedOptions = computed<IStatusTagOption[]>(() => {
  if (props.preset === "enabled") {
    return [
      {
        value: true,
        label: t("common.enable"),
        type: "success"
      },
      {
        value: false,
        label: t("common.disable"),
        type: "danger"
      }
    ];
  }
  return props.options ?? [];
});

const resolved = computed(() =>
  resolveStatusTag(props.value, resolvedOptions.value, {
    label: props.fallbackLabel ?? String(props.value ?? ""),
    type: props.type,
    effect: props.effect,
    size: props.size
  })
);
</script>

<template>
  <el-tag
    :type="resolved.type"
    :effect="resolved.effect"
    :size="resolved.size"
    :disable-transitions="props.disableTransitions"
  >
    <slot :option="resolved">{{ resolved.label }}</slot>
  </el-tag>
</template>
