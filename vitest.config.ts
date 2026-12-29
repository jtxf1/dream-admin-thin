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
    exclude: ["node_modules", "dist"]
  },
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src")
    }
  }
});
