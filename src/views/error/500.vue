<script setup lang="ts">
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { ReErrorPage } from "@/components/ReErrorPage";
import noServer from "@/assets/status/500.svg?component";

defineOptions({
  name: "500"
});

const router = useRouter();
const { t } = useI18n();
</script>

<template>
  <ReErrorPage
    :svg="noServer"
    :title="t('pages.error.serverError.title')"
    :message="t('pages.error.serverError.message')"
    @back="router.push('/')"
  />
</template>
