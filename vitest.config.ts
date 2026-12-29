import { defineConfig } from "vitest/config";
import { resolve } from "node:path";
import vue from "@vitejs/plugin-vue";
import VueI18nPlugin from "@intlify/unplugin-vue-i18n/vite";

export default defineConfig({
  plugins: [
    vue(),
    VueI18nPlugin({
      include: [resolve(import.meta.dirname, "./locales/**")],
      strictMessage: false
    })
  ],
  test: {
    globals: true,
    environment: "jsdom",
    include: ["src/__tests__/**/*.test.ts"],
    exclude: ["node_modules", "dist"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      // 基线略低于当前实测（62.43 / 54.26 / 65.33 / 63.39），先只防明显退化
      thresholds: {
        statements: 60,
        branches: 50,
        functions: 60,
        lines: 60
      }
    }
  },
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src")
    }
  }
});
