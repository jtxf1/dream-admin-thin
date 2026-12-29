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
  <div
    class="flex flex-wrap justify-center items-center gap-8 min-h-[640px] px-4 py-8"
  >
    <component :is="props.svg" class="max-w-full" />
    <div class="ml-0 sm:ml-12">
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
