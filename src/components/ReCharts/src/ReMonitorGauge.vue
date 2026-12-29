<script setup lang="ts">
import { ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useECharts } from "@pureadmin/utils";
import { useChartTheme } from "@/hooks/useChartTheme";

/**
 * 系统监控仪表盘组件
 * 显示 CPU、内存和交换空间的使用情况
 */
defineOptions({
  name: "GaugeChart"
});

// --- 定义从父组件接收的 props ---
interface Props {
  /**
   * CPU使用值
   */
  cpuValue?: number;
  /**
   * 内存使用值
   */
  romValue?: number;
  /**
   * 交换空间使用值
   */
  swapValue?: number;
}

// 使用 withDefaults 为可选 prop 设置默认值
const props = withDefaults(defineProps<Props>(), {
  cpuValue: 0,
  romValue: 50,
  swapValue: 90
});

const { t, locale } = useI18n();

// --- 兼容dark主题 ---
const { theme } = useChartTheme("default");

// --- 初始化ECharts ---
const chartRef = ref();
const { setOptions } = useECharts(chartRef, { theme });

/**
 * 仪表盘数据
 */
const gaugeData = ref([
  {
    value: props.cpuValue,
    name: "CPU",
    title: {
      offsetCenter: ["-40%", "80%"]
    },
    detail: {
      offsetCenter: ["-40%", "95%"]
    }
  },
  {
    value: props.romValue,
    name: t("pages.welcome.gauge.memory"),
    title: {
      offsetCenter: ["0%", "80%"]
    },
    detail: {
      offsetCenter: ["0%", "95%"]
    }
  },
  {
    value: props.swapValue,
    name: t("pages.welcome.gauge.swap"),
    title: {
      offsetCenter: ["40%", "80%"]
    },
    detail: {
      offsetCenter: ["40%", "95%"]
    }
  }
]);

/**
 * 初始化图表配置
 */
const initChartOptions = () => {
  setOptions({
    tooltip: {
      formatter: "{a} <br/>{b} : {c}%"
    },
    series: [
      {
        name: t("pages.welcome.gauge.systemMonitor"),
        type: "gauge",
        title: {
          fontSize: 14
        },
        detail: {
          width: 40,
          height: 14,
          fontSize: 14,
          color: "#fff",
          backgroundColor: "inherit",
          borderRadius: 3,
          formatter: "{value}%"
        },
        anchor: {
          show: true,
          showAbove: true,
          size: 18,
          itemStyle: {
            color: "#FAC858"
          }
        },
        pointer: {
          icon: "path://M2.9,0.7L2.9,0.7c1.4,0,2.6,1.2,2.6,2.6v115c0,1.4-1.2,2.6-2.6,2.6l0,0c-1.4,0-2.6-1.2-2.6-2.6V3.3C0.3,1.9,1.4,0.7,2.9,0.7z",
          width: 8,
          length: "80%",
          offsetCenter: [0, "8%"]
        },
        progress: {
          show: true,
          overlap: true,
          roundCap: true
        },
        axisLine: {
          roundCap: true
        },
        data: gaugeData.value
      }
    ]
  });
};

// 初始化图表
initChartOptions();

// --- 监听 props 变化 ---
watch(
  () => [props.cpuValue, props.romValue, props.swapValue] as const,
  ([cpuValue, romValue, swapValue]) => {
    // 只监听实际使用的字段并整体替换数组，浅监听即可捕获
    const values = [cpuValue, romValue, swapValue];
    gaugeData.value = gaugeData.value.map((item, index) => ({
      ...item,
      value: values[index]
    }));
  }
);

// --- 监听语言变化 ---
watch(
  () => locale.value,
  () => {
    gaugeData.value = gaugeData.value.map((item, index) =>
      index === 1
        ? { ...item, name: t("pages.welcome.gauge.memory") }
        : index === 2
          ? { ...item, name: t("pages.welcome.gauge.swap") }
          : item
    );
    initChartOptions();
  }
);

// --- 监听 gaugeData 变化 ---
watch(gaugeData, newGaugeData => {
  // gaugeData 以整体替换方式更新，浅监听即可，避免每次回调深度遍历
  setOptions({
    clear: false,
    series: [
      {
        data: newGaugeData
      }
    ]
  });
});
</script>

<template>
  <div ref="chartRef" style="height: 55vh" />
</template>
