<script setup lang="ts">
import { fadeUpMotion } from "@/utils/motion";
import { onMounted } from "vue";
import { useI18n } from "vue-i18n";
import ReCol from "@/components/ReCol";
import { useDark } from "./utils";
import { ReNormalCountTo } from "@/components/ReCountTo";
import { ReSparkLine, ReRoundChart } from "@/components/ReCharts";
import { chartData } from "./data";
import { ReSystemMonitorPanel } from "@/components/ReSystemMonitorPanel";
import { useMonitorData } from "@/hooks/useMonitorData";
import { getToken } from "@/utils/auth";
import { useMonitorStream } from "@/hooks/useMonitorStream";
import { Logger } from "@/utils/http/modules/logger";

defineOptions({
  name: "Welcome"
});

const { t } = useI18n();
const { isDark } = useDark();

const {
  monitor,
  cpuValue,
  romValue,
  swapValue,
  cpuData,
  romData,
  xData,
  push
} = useMonitorData();

const { connect } = useMonitorStream({
  mode: "fetch-stream",
  url: "/auth/sse/objects",
  // 与原实现一致：连接状态写入 useSSEStore
  syncStoreStatus: true,
  request: {
    method: "POST",
    headers: {
      Authorization: getToken().accessToken
    },
    body: JSON.stringify({ topic: "news" })
  },
  onData: push,
  onError: err => Logger.error("SSE错误", err)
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
  >
    <template #stat-cards>
      <re-col
        v-for="(item, index) in chartData"
        :key="index"
        v-motion="fadeUpMotion(80 * (index + 1))"
        class="mb-4.5"
        :value="6"
        :md="12"
        :sm="12"
        :xs="24"
      >
        <el-card class="line-card" shadow="never">
          <div class="flex justify-between">
            <span class="text-md font-medium">
              {{ t(item.name) }}
            </span>
            <div
              class="w-8 h-8 flex justify-center items-center rounded-md"
              :style="{
                backgroundColor: isDark ? 'transparent' : item.bgColor
              }"
            >
              <IconifyIconOffline
                :icon="item.icon"
                :color="item.color"
                width="18"
              />
            </div>
          </div>
          <div class="flex justify-between items-start mt-3">
            <div class="w-1/2">
              <ReNormalCountTo
                :duration="item.duration"
                :fontSize="'1.6em'"
                :startVal="100"
                :endVal="item.value"
              />
              <p class="font-medium text-green-500">{{ item.percent }}</p>
            </div>
            <ReSparkLine
              v-if="item.data.length > 1"
              class="w-1/2!"
              :color="item.color"
              :data="item.data"
            />
            <ReRoundChart v-else class="w-1/2!" />
          </div>
        </el-card>
      </re-col>
    </template>
  </ReSystemMonitorPanel>
</template>

<style lang="scss" scoped>
/* 使用Tailwind工具类替代原有样式 */

/* :deep(.el-card) 已通过在el-card组件上添加class="border-0"实现 */

/* .main-content 已通过在父容器上添加class="mt-5 mx-5"实现 */
</style>
