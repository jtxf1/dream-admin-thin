<script setup lang="ts">
import { onMounted, onBeforeUnmount } from "vue";
import { useI18n } from "vue-i18n";
import { ReSystemMonitorPanel } from "@/components/ReSystemMonitorPanel";
import { useMonitorData } from "@/hooks/useMonitorData";
import { getToken, formatToken } from "@/utils/auth";
import { type Monitor } from "@/api/monitor/monitor";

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

let eventSource: EventSource | null = null;

// 组件挂载后启动定时器
onMounted(() => {
  const data = getToken();
  // 连接 SSE 服务端
  eventSource = new EventSource(
    "http://localhost:8888/auth/sse/objects2?token=" +
      formatToken(data.accessToken)
  );

  // 默认的 message 事件
  eventSource.onmessage = (e: MessageEvent) => {
    try {
      const data: Monitor = JSON.parse(e.data) as Monitor; // 如果后端传 JSON，就解析
      push(data);
    } catch {
      console.error("解析 SSE 消息失败：", e.data);
    }
  };

  // 如果服务端定义了 event: error
  eventSource.addEventListener("error", e => {
    eventSource.close();
    eventSource = null;
  });
});

// 组件卸载前清理定时器
onBeforeUnmount(() => {
  if (eventSource) {
    eventSource.close();
    eventSource = null;
  }
});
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
