<template>
  <ReLoading
    :loading="isGlobalLoading"
    type="fullscreen"
    :text="loadingText"
    :spinnerType="spinnerType"
  />
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useLoadingStore } from "@/store/modules/loading";
import ReLoading from "@/components/ReLoading/src/index.vue";

const loadingStore = useLoadingStore();
const { t } = useI18n();

const isGlobalLoading = computed(() => loadingStore.isGlobalLoading);

const loadingText = computed(() => t("common.loading"));
const spinnerType = "circle";
</script>
