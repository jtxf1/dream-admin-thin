import {
  type RouterHistory,
  type RouteRecordRaw,
  createWebHistory,
  createWebHashHistory
} from "vue-router";
import { useTimeoutFn } from "@vueuse/core";
import { router } from "../index";
import { buildHierarchyTree } from "@/utils/tree";
import { usePermissionStoreHook } from "@/store/modules/permission";

const IFrame = () => import("@/layout/frame.vue");
// https://cn.vitejs.dev/guide/features.html#glob-import
const modulesRoutes = import.meta.glob("/src/views/**/*.{vue,tsx}");

function addPathMatch() {
  if (!router.hasRoute("pathMatch")) {
    router.addRoute({
      path: "/:pathMatch(.*)",
      name: "pathMatch",
      redirect: "/error/404"
    });
  }
}

/**
 * 将多级嵌套路由处理成一维数组
 * @param routesList 传入路由
 * @returns 返回处理后的一维路由
 */
function formatFlatteningRoutes<T extends RouteRecordRaw>(
  routesList: T[]
): T[] {
  if (routesList.length === 0) return routesList;

  // 使用递归和reduce方法扁平化路由，避免频繁的数组拼接操作
  const flattenRoutes = (routes: T[]): T[] => {
    return routes.reduce((acc, route) => {
      acc.push(route);
      if (route.children && route.children.length > 0) {
        acc.push(...flattenRoutes(route.children as T[]));
      }
      return acc;
    }, [] as T[]);
  };

  return flattenRoutes(buildHierarchyTree(routesList));
}

/**
 * 一维数组处理成多级嵌套数组（三级及以上的路由全部拍成二级，keep-alive 只支持到二级缓存）
 * https://github.com/pure-admin/vue-pure-admin/issues/67
 * @param routesList 处理后的一维路由菜单数组
 * @returns 返回将一维数组重新处理成规定路由的格式
 */
function formatTwoStageRoutes<T extends RouteRecordRaw>(routesList: T[]): T[] {
  if (routesList.length === 0) return routesList;
  const newRoutesList: T[] = [];
  routesList.forEach((v: T) => {
    if (v.path === "/") {
      newRoutesList.push({
        component: v.component,
        name: v.name,
        path: v.path,
        redirect: v.redirect,
        meta: v.meta,
        children: []
      } as T);
    } else {
      newRoutesList[0]?.children?.push({ ...v });
    }
  });
  return newRoutesList;
}

/** 处理缓存路由（添加、删除、刷新） */
function handleAliveRoute({ name }: ToRouteType, mode?: string) {
  switch (mode) {
    case "add":
      usePermissionStoreHook().cacheOperate({
        mode: "add",
        name
      });
      break;
    case "delete":
      usePermissionStoreHook().cacheOperate({
        mode: "delete",
        name
      });
      break;
    case "refresh":
      usePermissionStoreHook().cacheOperate({
        mode: "refresh",
        name
      });
      break;
    default:
      usePermissionStoreHook().cacheOperate({
        mode: "delete",
        name
      });
      useTimeoutFn(() => {
        usePermissionStoreHook().cacheOperate({
          mode: "add",
          name
        });
      }, 100);
  }
}

/** 过滤后端传来的动态路由 重新生成规范路由 */
function addAsyncRoutes<T extends RouteRecordRaw>(
  arrRoutes: Array<T>
): Array<T> {
  if (!arrRoutes || !arrRoutes.length) return arrRoutes;
  const modulesRoutesKeys = Object.keys(modulesRoutes);
  arrRoutes.forEach((v: T) => {
    // 将backstage属性加入meta，标识此路由为后端返回路由
    v.meta = v.meta || { title: "" };
    v.meta.backstage = true;
    // 父级的redirect属性取值：如果子级存在且父级的redirect属性不存在，默认取第一个子级的path；如果子级存在且父级的redirect属性存在，取存在的redirect属性，会覆盖默认值
    if (v?.children && v.children.length && !v.redirect)
      v.redirect = v.children[0].path;
    // 父级的name属性取值：如果子级存在且父级的name属性不存在，默认取第一个子级的name；如果子级存在且父级的name属性存在，取存在的name属性，会覆盖默认值（注意：测试中发现父级的name不能和子级name重复，如果重复会造成重定向无效（跳转404），所以这里给父级的name起名的时候后面会自动加上`Parent`，避免重复）
    if (v?.children && v.children.length && !v.name)
      v.name = ((v.children[0].name as string) + "Parent") as any;
    if (v.meta?.frameSrc) {
      v.component = IFrame;
    } else {
      // 对后端传component组件路径和不传做兼容（如果后端传component组件路径，那么path可以随便写，如果不传，component组件路径会跟path保持一致）
      const targetKey = v?.component
        ? modulesRoutesKeys.find(ev => ev.includes(v.component as any))
        : modulesRoutesKeys.find(ev => ev.includes(v.path));
      v.component = targetKey ? modulesRoutes[targetKey] : undefined;
    }
    if (v?.children && v.children.length) {
      addAsyncRoutes(v.children as Array<T>);
    }
  });
  return arrRoutes;
}

/** 获取路由历史模式 https://next.router.vuejs.org/zh/guide/essentials/history-mode.html */
function getHistoryMode(routerHistory): RouterHistory {
  // len为1 代表只有历史模式 为2 代表历史模式中存在base参数 https://next.router.vuejs.org/zh/api/#%E5%8F%82%E6%95%B0-1
  const historyMode = routerHistory.split(",");
  const leftMode = historyMode[0];
  const rightMode = historyMode[1];
  // no param
  if (historyMode.length === 1) {
    if (leftMode === "hash") {
      return createWebHashHistory("");
    } else if (leftMode === "h5") {
      return createWebHistory("");
    }
  } //has param
  else if (historyMode.length === 2) {
    if (leftMode === "hash") {
      return createWebHashHistory(rightMode);
    } else if (leftMode === "h5") {
      return createWebHistory(rightMode);
    }
  }
}

export {
  addPathMatch,
  formatFlatteningRoutes,
  formatTwoStageRoutes,
  handleAliveRoute,
  addAsyncRoutes,
  getHistoryMode
};
