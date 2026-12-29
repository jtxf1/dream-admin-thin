import { describe, expect, it, vi } from "vitest";

const { isDark } = vi.hoisted(() => ({ isDark: { value: false } }));
vi.mock("@pureadmin/utils", () => ({ useDark: () => ({ isDark }) }));

import { useChartTheme } from "@/hooks/useChartTheme";

describe("useChartTheme", () => {
  it("暗色模式统一返回 dark", () => {
    isDark.value = true;
    const { theme } = useChartTheme("light");
    expect(theme.value).toBe("dark");
    expect(useChartTheme("default").theme.value).toBe("dark");
  });

  it("亮色模式保持各图表原有主题名", () => {
    isDark.value = false;
    expect(useChartTheme("light").theme.value).toBe("light");
    expect(useChartTheme("default").theme.value).toBe("default");
    expect(useChartTheme().theme.value).toBe("default");
  });
});
