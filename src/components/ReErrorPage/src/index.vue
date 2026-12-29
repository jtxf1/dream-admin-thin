<script setup lang="ts">
import { fadeUpMotion } from "@/utils/motion";
import { useI18n } from "vue-i18n";
import type { IReErrorPageEmits, IReErrorPageProps } from "./types";

defineOptions({
  name: "ReErrorPage"
});

const props = defineProps<IReErrorPageProps>();
const emit = defineEmits<IReErrorPageEmits>();
const { t } = useI18n();
</script>

<template>
  <div class="flex justify-center items-center h-[640px]">
    <component :is="props.svg" />
    <div class="ml-12">
      <p
        v-motion="fadeUpMotion(80)"
        class="font-medium text-4xl mb-4! dark:text-white"
      >
        {{ props.title }}
      </p>
      <p v-motion="fadeUpMotion(120)" class="mb-4! text-gray-500">
        {{ props.message }}
      </p>
      <el-button
        v-motion="fadeUpMotion(160)"
        type="primary"
        @click="emit('back')"
      >
        {{ props.backText ?? t("common.backHome") }}
      </el-button>
    </div>
  </div>
</template>
