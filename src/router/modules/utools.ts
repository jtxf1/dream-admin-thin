import { $t } from "@/plugins/i18n";
import { menuoverflow } from "@/router/enums";

/**
 * 演示/试验路由：仅开发环境注册。
 * `import.meta.env.DEV` 在生产构建时会被静态替换为 `false`，整个分支及其动态 import
 * 会被 Rollup 消除，因此不会进入生产路由表，也不会生成对应的异步 chunk。
 */
const demoRoutes: Array<RouteChildrenConfigsTable> = import.meta.env.DEV
  ? [
      {
        path: "/editor1/index",
        name: "editor1",
        component: () => import("@/demos/editor/index.vue"),
        meta: {
          title: $t("menus.editor")
        }
      },
      {
        path: "/line",
        name: "LineViewer",
        component: () => import("@/components/ReCharts/src/ReMonitorLine.vue"),
        meta: {
          title: $t("menus.line")
        }
      },
      {
        path: "/sse",
        name: "SseViewer",
        component: () => import("@/demos/sse"),
        meta: {
          title: $t("menus.sse")
        }
      },
      {
        path: "/editorCode/index",
        name: "editorCode",
        component: () => import("@/demos/code-editor/index.vue"),
        meta: {
          title: $t("menus.editorCode")
        }
      },
      {
        path: "/components/echarts/gauge",
        name: "gauge",
        component: () => import("@/components/ReCharts/src/ReMonitorGauge.vue"),
        meta: {
          title: $t("menus.gauge")
        }
      }
    ]
  : [];

export default {
  path: "/utools",
  redirect: "/utools/403",
  meta: {
    icon: "ep:tools",
    showLink: true,
    title: $t("menus.webUtools"),
    rank: menuoverflow
  },
  children: [
    {
      path: "/formUpload",
      name: "FormUpload",
      component: () => import("@/views/maint/database/upload.vue"),
      meta: {
        title: $t("menus.formUpload")
      }
    },
    ...demoRoutes,
    {
      path: "/error/403",
      name: "403",
      component: () => import("@/views/error/403.vue"),
      meta: {
        title: $t("menus.pureFourZeroOne")
      }
    },
    {
      path: "/error/404",
      name: "404",
      component: () => import("@/views/error/404.vue"),
      meta: {
        title: $t("menus.pureFourZeroFour")
      }
    },
    {
      path: "/error/500",
      name: "500",
      component: () => import("@/views/error/500.vue"),
      meta: {
        title: $t("menus.pureFive")
      }
    }
  ]
} satisfies RouteConfigsTable;
