<script setup lang="ts">
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { ReErrorPage } from "@/components/ReErrorPage";
import noExist from "@/assets/status/404.svg?component";

defineOptions({
  name: "404"
});

const router = useRouter();
const { t } = useI18n();
</script>

<template>
  <ReErrorPage
    :svg="noExist"
    :title="t('pages.error.notFound.title')"
    :message="t('pages.error.notFound.message')"
    @back="router.push('/')"
  />
</template>
