<script setup lang="ts">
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
        v-motion
        class="font-medium text-4xl mb-4! dark:text-white"
        :initial="{
          opacity: 0,
          y: 100
        }"
        :enter="{
          opacity: 1,
          y: 0,
          transition: {
            delay: 80
          }
        }"
      >
        {{ props.title }}
      </p>
      <p
        v-motion
        class="mb-4! text-gray-500"
        :initial="{
          opacity: 0,
          y: 100
        }"
        :enter="{
          opacity: 1,
          y: 0,
          transition: {
            delay: 120
          }
        }"
      >
        {{ props.message }}
      </p>
      <el-button
        v-motion
        type="primary"
        :initial="{
          opacity: 0,
          y: 100
        }"
        :enter="{
          opacity: 1,
          y: 0,
          transition: {
            delay: 160
          }
        }"
        @click="emit('back')"
      >
        {{ props.backText ?? t("common.backHome") }}
      </el-button>
    </div>
  </div>
</template>
