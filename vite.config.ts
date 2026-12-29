import { getPluginsList } from "./build/plugins.js";
import { include, exclude } from "./build/optimize.js";
import { type UserConfigExport, type ConfigEnv, loadEnv } from "vite";
import {
  root,
  alias,
  wrapperEnv,
  pathResolve,
  __APP_INFO__
} from "./build/utils.js";
import { CHUNK_SIZE_WARNING_LIMIT_KB } from "./build/constants.js";

export default ({ mode }: ConfigEnv): UserConfigExport => {
  const {
    VITE_CDN,
    VITE_PORT,
    VITE_COMPRESSION,
    VITE_PUBLIC_PATH,
    VITE_APP_BASE_API,
    VITE_APP_WS_API
  } = wrapperEnv(loadEnv(mode, root));
  return {
    base: VITE_PUBLIC_PATH,
    root,
    resolve: {
      alias
    },
    // 服务端渲染
    server: {
      // 端口号
      port: VITE_PORT,
      host: "0.0.0.0",
      cors: true,
      open: true,
      // 本地跨域代理 https://cn.vitejs.dev/config/server-options.html#server-proxy
      proxy: {
        "/api": {
          // 这里填写后端地址
          target: VITE_APP_BASE_API + "api",
          changeOrigin: true,
          rewrite: path => path.replace(/^\/api/, "")
        },
        "/auth/sse": {
          // 这里填写后端地址
          target: VITE_APP_BASE_API + "auth/sse",
          changeOrigin: true,
          configure: proxy => {
            // 请求事件：禁用请求压缩
            proxy.on("proxyReq", proxyReq => {
              proxyReq.setHeader("Accept-Encoding", "identity"); // 禁用压缩
              proxyReq.setHeader("Cache-Control", "no-cache"); // 禁用缓存
            });
            // 响应事件：处理 SSE 响应
            proxy.on("proxyRes", (proxyRes, req, res) => {
              // 检查是否为 SSE 响应
              const contentType = proxyRes.headers["content-type"];
              if (contentType && contentType.includes("text/event-stream")) {
                // 禁用响应压缩，保留 SSE 原始响应头
                res.setHeader("Content-Encoding", "identity");
                res.setHeader("Cache-Control", "no-cache");
                res.setHeader("Connection", "keep-alive"); // 保持长连接
                res.setHeader("X-Accel-Buffering", "no"); // 禁用 Nginx 缓冲
              }
            });
          },
          rewrite: path => path.replace(/^\/auth\/sse/, "")
        },
        "/auth": {
          // 这里填写后端地址
          target: VITE_APP_BASE_API + "auth",
          changeOrigin: true,
          rewrite: path => path.replace(/^\/auth/, "")
        },
        "/avatar": {
          // 这里填写后端地址
          target: VITE_APP_BASE_API + "avatar",
          changeOrigin: true,
          rewrite: path => path.replace(/^\/avatar/, "")
        },
        "/file": {
          // 这里填写后端地址
          target: VITE_APP_BASE_API + "file",
          changeOrigin: true,
          rewrite: path => path.replace(/^\/file/, "")
        },
        "/ws": {
          // 这里填写后端地址
          target: VITE_APP_WS_API,
          changeOrigin: true,
          ws: true,
          rewrite: path => path.replace(/^\/ws/, "")
        },
        "/hello": {
          // 这里填写后端地址
          target: "https://free.picui.cn",
          changeOrigin: true,
          secure: false,
          rewrite: path => path.replace(/^\/hello/, "")
        }
      },
      // 预热文件以提前转换和缓存结果，降低启动期间的初始页面加载时长并防止转换瀑布
      warmup: {
        clientFiles: ["./index.html", "./src/{views,components}/*"]
      }
    },
    plugins: getPluginsList(VITE_CDN, VITE_COMPRESSION),
    // https://cn.vitejs.dev/config/dep-optimization-options.html#dep-optimization-options
    optimizeDeps: {
      include,
      exclude
    },
    build: {
      // https://cn.vitejs.dev/guide/build.html#browser-compatibility
      target: "es2015",
      sourcemap: false,
      // 保留体积告警的监控意义，超过阈值即在构建日志中提示
      chunkSizeWarningLimit: CHUNK_SIZE_WARNING_LIMIT_KB,
      // 启用CSS代码分割
      cssCodeSplit: true,
      // 启用terser压缩
      minify: "terser",
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true
        }
      },
      rollupOptions: {
        input: {
          index: pathResolve("./index.html", import.meta.url)
        },
        output: {
          chunkFileNames: "static/js/[name]-[hash].js",
          entryFileNames: "static/js/[name]-[hash].js",
          assetFileNames: "static/[ext]/[name]-[hash].[ext]",

          // 代码分割策略：按包名边界判断，避免 "vue" 等子串误匹配
          manualChunks(id: string) {
            const modulePath = id.split(/node_modules[\\/]/).pop();
            if (!modulePath || modulePath === id) return;

            const segments = modulePath.split(/[\\/]/);
            const packageName = modulePath.startsWith("@")
              ? segments.slice(0, 2).join("/")
              : segments[0];

            if (
              packageName === "vue" ||
              packageName === "vue-router" ||
              packageName === "pinia" ||
              packageName === "axios" ||
              packageName.startsWith("@vue/")
            ) {
              return "vendor";
            }
            if (
              packageName === "element-plus" ||
              packageName === "@element-plus/icons-vue"
            ) {
              return "element";
            }
            if (packageName === "echarts" || packageName === "zrender") {
              return "echarts";
            }
            if (packageName.startsWith("@wangeditor/")) {
              return "editor";
            }
            if (
              packageName === "@pureadmin/utils" ||
              packageName === "@vueuse/core" ||
              packageName === "dayjs" ||
              packageName === "mitt"
            ) {
              return "utils";
            }
          }
        }
      }
    },
    define: {
      __INTLIFY_PROD_DEVTOOLS__: false,
      __APP_INFO__: JSON.stringify(__APP_INFO__)
    }
  };
};
