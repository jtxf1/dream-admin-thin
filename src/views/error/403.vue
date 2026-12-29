<script setup lang="ts">
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { ReErrorPage } from "@/components/ReErrorPage";
import noAccess from "@/assets/status/403.svg?component";

defineOptions({
  name: "403"
});

const router = useRouter();
const { t } = useI18n();
</script>

<template>
  <ReErrorPage
    :svg="noAccess"
    :title="t('pages.error.forbidden.title')"
    :message="t('pages.error.forbidden.message')"
    @back="router.push('/')"
  />
</template>
