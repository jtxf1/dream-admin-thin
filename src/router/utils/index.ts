import { RouteCache } from "./cache";
import { RouteSort } from "./sort";
import { RouteFilter } from "./filter";
import { RouteUtil } from "./util";
import {
  hasAuth,
  getAuths,
  handleTopMenu,
  getTopMenu,
  useDetail
} from "./auth";
import {
  addPathMatch,
  getHistoryMode,
  addAsyncRoutes,
  handleAliveRoute,
  formatTwoStageRoutes,
  formatFlatteningRoutes
} from "./transform";
import { initRouter, handleAsyncRoutes } from "./bootstrap";

export { RouteCache, RouteSort, RouteFilter, RouteUtil };
export {
  hasAuth,
  getAuths,
  initRouter,
  getTopMenu,
  handleTopMenu,
  useDetail,
  handleAsyncRoutes,
  addPathMatch,
  getHistoryMode,
  addAsyncRoutes,
  handleAliveRoute,
  formatTwoStageRoutes,
  formatFlatteningRoutes
};

// 保持向后兼容的导出
export const ascending = RouteSort.ascending;
export const filterTree = RouteFilter.filterTree;
export const isOneOfArray = RouteUtil.isOneOfArray;
export const getParentPaths = RouteUtil.getParentPaths;
export const findRouteByPath = RouteUtil.findRouteByPath;
export const filterNoPermissionTree = RouteFilter.filterNoPermissionTree;
