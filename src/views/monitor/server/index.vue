<script setup lang="ts">
import { onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { ReSystemMonitorPanel } from "@/components/ReSystemMonitorPanel";
import { useMonitorData } from "@/hooks/useMonitorData";
import { getToken, formatToken } from "@/utils/auth";
import { useMonitorStream } from "@/hooks/useMonitorStream";
import { Logger } from "@/utils/http/modules/logger";

defineOptions({
  name: "Server"
});

const { t } = useI18n();

const {
  monitor,
  cpuValue,
  romValue,
  swapValue,
  cpuData,
  romData,
  xData,
  push
} = useMonitorData({ swapField: "usageRate" });

const { connect } = useMonitorStream({
  mode: "event-source",
  // 保留原有端点与协议（GET + token 查询参数），仅统一连接入口
  url:
    "http://localhost:8888/auth/sse/objects2?token=" +
    formatToken(getToken().accessToken),
  onData: push,
  onError: () => Logger.error("解析 SSE 消息失败")
});

// 组件挂载后建立连接（卸载清理由 hook 自动完成）
onMounted(connect);
</script>

<template>
  <ReSystemMonitorPanel
    :monitor="monitor"
    :cpu-value="cpuValue"
    :rom-value="romValue"
    :swap-value="swapValue"
    :cpu-data="cpuData"
    :rom-data="romData"
    :x-data="xData"
    :section-titles="{
      gauge: t('pages.monitor.server.systemMonitor'),
      config: t('pages.monitor.server.systemConfig'),
      chart: t('pages.monitor.server.dataStatistics')
    }"
  />
</template>

<style lang="scss" scoped>
/* 使用Tailwind工具类替代原有样式 */

/* :deep(.el-card) 已通过在el-card组件上添加class="border-0"实现 */

/* .main-content 已通过在父容器上添加class="mt-5 mx-5"实现 */
</style>
