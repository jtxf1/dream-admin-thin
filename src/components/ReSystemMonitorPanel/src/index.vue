<script setup lang="ts">
import { useI18n } from "vue-i18n";
import ReCol from "@/components/ReCol";
import Gauge from "@/views/components/echarts/gauge.vue";
import Line from "@/views/components/echarts/line.vue";
import type { IReSystemMonitorPanelProps } from "./types";

defineOptions({
  name: "ReSystemMonitorPanel"
});

const props = defineProps<IReSystemMonitorPanelProps>();
const { t } = useI18n();

/**
 * 将 GPU VRAM 从 bit 转换为 GB (不保留小数)
 * @param vRam VRAM 值
 */
function convertVramBitToGB(vRam: number | null | any): string {
  if (vRam != null) {
    const bitsPerGB = 1024 * 1024 * 1024;
    return `${Math.floor(vRam / bitsPerGB)}`;
  }
  return "";
}
</script>

<template>
  <div>
    <el-row :gutter="24" justify="space-around">
      <slot name="stat-cards" />

      <re-col
        v-motion
        class="mb-4.5"
        :value="14"
        :xs="24"
        :initial="{
          opacity: 0,
          y: 100
        }"
        :enter="{
          opacity: 1,
          y: 0,
          transition: {
            delay: 400
          }
        }"
      >
        <el-card class="bar-card" shadow="never">
          <div v-if="props.sectionTitles?.gauge" class="flex justify-between">
            <span class="text-md font-medium">
              {{ props.sectionTitles.gauge }}
            </span>
          </div>
          <Gauge
            :cpu-value="props.cpuValue"
            :rom-value="props.romValue"
            :swap-value="props.swapValue"
          />
        </el-card>
      </re-col>

      <re-col
        v-motion
        class="mb-4.5"
        :value="8"
        :xs="24"
        :initial="{
          opacity: 0,
          y: 100
        }"
        :enter="{
          opacity: 1,
          y: 0,
          transition: {
            delay: 480
          }
        }"
      >
        <el-card shadow="never">
          <div v-if="props.sectionTitles?.config" class="flex justify-between">
            <span class="text-md font-medium">
              {{ props.sectionTitles.config }}
            </span>
          </div>
          <table
            class="demo-typo-size"
            style="width: 100%; table-layout: fixed; border-collapse: collapse"
          >
            <tbody>
              <tr>
                <td style="width: 10%; padding: 8px; border: 1px solid #eee">
                  {{ t("pages.welcome.os") }}
                </td>
                <td
                  class="color-dark-light"
                  style="width: 50%; padding: 8px; border: 1px solid #eee"
                >
                  <pre>{{ props.monitor?.sys?.os }}<br />{{ t("pages.monitor.server.fields.running") }}:{{ props.monitor?.sys?.day }}<br />ip:{{ props.monitor?.sys?.ip }}</pre>
                </td>
              </tr>
              <tr>
                <td style="padding: 8px; border: 1px solid #eee">
                  {{ t("pages.welcome.cpu") }}
                </td>
                <td style="padding: 8px; border: 1px solid #eee">
                  <pre>{{ props.monitor?.cpu?.name }}<br />{{ props.monitor?.cpu?.core }}<br />{{ props.monitor?.cpu?.logic }}<br />{{ props.monitor?.cpu?.used }}/{{ props.monitor?.cpu?.idle }}</pre>
                </td>
              </tr>
              <tr>
                <td style="padding: 8px; border: 1px solid #eee">
                  {{ t("pages.monitor.server.fields.memory") }}
                </td>
                <td style="padding: 8px; border: 1px solid #eee">
                  {{ props.monitor?.memory?.used }}/{{
                    props.monitor?.memory?.total
                  }}<br />{{
                    t("pages.monitor.server.available", {
                      value: props.monitor?.memory?.available
                    })
                  }}
                </td>
              </tr>
              <tr>
                <td style="padding: 8px; border: 1px solid #eee">
                  {{ t("pages.monitor.server.fields.disk") }}
                </td>
                <td style="padding: 8px; border: 1px solid #eee">
                  {{ props.monitor?.disk?.used }}/{{ props.monitor?.disk?.total
                  }}<br />{{
                    t("pages.monitor.server.available", {
                      value: props.monitor?.disk?.available
                    })
                  }}
                </td>
              </tr>
              <tr>
                <td style="padding: 8px; border: 1px solid #eee">
                  {{ t("pages.monitor.server.fields.gpu") }}
                </td>
                <td style="padding: 8px; border: 1px solid #eee">
                  <pre>{{ props.monitor?.gpu?.name }} <br />{{ convertVramBitToGB(props.monitor?.gpu?.vRam) }}GB</pre>
                </td>
              </tr>
              <tr>
                <td style="padding: 8px; border: 1px solid #eee">
                  {{ t("pages.monitor.server.fields.swap") }}
                </td>
                <td style="padding: 8px; border: 1px solid #eee">
                  <pre>{{ props.monitor?.swap?.used }}/{{ props.monitor?.swap?.total }}<br />{{ t("pages.monitor.server.available", { value: props.monitor?.swap?.available }) }}</pre>
                </td>
              </tr>
            </tbody>
          </table>
        </el-card>
      </re-col>

      <re-col
        v-motion
        class="mb-4.5"
        :value="24"
        :xs="24"
        :initial="{
          opacity: 0,
          y: 100
        }"
        :enter="{
          opacity: 1,
          y: 0,
          transition: {
            delay: 560
          }
        }"
      >
        <el-card shadow="never" class="h-120">
          <div v-if="props.sectionTitles?.chart" class="flex justify-between">
            <span class="text-md font-medium">
              {{ props.sectionTitles.chart }}
            </span>
          </div>
          <div class="flex justify-between items-start mt-3">
            <Line
              :cpu-data="props.cpuData"
              :rom-data="props.romData"
              :x-data="props.xData"
            />
          </div>
        </el-card>
      </re-col>
    </el-row>
  </div>
</template>
