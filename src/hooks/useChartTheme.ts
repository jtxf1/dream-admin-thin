import { computed } from "vue";
import { useDark } from "@pureadmin/utils";

/**
 * 统一 ECharts 明暗主题计算，替代各图表组件内重复的 `useDark` + `computed(theme)`。
 * @param lightTheme 亮色主题名：welcome 图表用 `light`，监控图表用 `default`
 */
export function useChartTheme(lightTheme: "light" | "default" = "default") {
  const { isDark } = useDark();
  const theme = computed(() => (isDark.value ? "dark" : lightTheme));
  return { isDark, theme };
}
