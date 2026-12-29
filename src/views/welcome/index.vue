<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import ReCol from "@/components/ReCol";
import { useDark } from "./utils";
import { ReNormalCountTo } from "@/components/ReCountTo";
import { lineChart, roundChart } from "./components/chart";
import { chartData } from "./data";
import { ReSystemMonitorPanel } from "@/components/ReSystemMonitorPanel";
import { useMonitorData } from "@/hooks/useMonitorData";
import { type Monitor } from "@/api/monitor/monitor";
import { useEventSource } from "@/utils/sse";
import { getToken } from "@/utils/auth";
import { useSSEStore } from "@/store/modules/sse";

defineOptions({
  name: "Welcome"
});

const { t } = useI18n();
const { isDark } = useDark();

// 获取 SSE store 实例
const sseStore = useSSEStore();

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

const { connect } = useEventSource();

const indexSSE = ref(0);
// 组件挂载后启动定时器
onMounted(() => {
  connect("/auth/sse/objects", {
    method: "POST",
    headers: {
      Authorization: getToken().accessToken
    },
    body: JSON.stringify({ topic: "news" }),
    onOpen: () => {
      sseStore.setConnectionStatus(true);
    },
    onError: err => console.error("SSE错误", err)
  });

  // 监听 SSE 数据变化
  watch(
    () => sseStore.sseData,
    newData => {
      if (newData) {
        // 将解析后的数据赋值给 monitorCPU
        if (newData.parsedData.length > 0) {
          const latestData = newData.parsedData[indexSSE.value] as Monitor;
          indexSSE.value += 1;
          if (indexSSE.value >= newData.parsedData.length) {
            indexSSE.value = 0;
          }
          if (latestData) {
            push(latestData);
          }
        }
      }
    },
    { deep: true }
  );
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
  >
    <template #stat-cards>
      <re-col
        v-for="(item, index) in chartData"
        :key="index"
        v-motion
        class="mb-4.5"
        :value="6"
        :md="12"
        :sm="12"
        :xs="24"
        :initial="{
          opacity: 0,
          y: 100
        }"
        :enter="{
          opacity: 1,
          y: 0,
          transition: {
            delay: 80 * (index + 1)
          }
        }"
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
            <lineChart
              v-if="item.data.length > 1"
              class="w-1/2!"
              :color="item.color"
              :data="item.data"
            />
            <roundChart v-else class="w-1/2!" />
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
