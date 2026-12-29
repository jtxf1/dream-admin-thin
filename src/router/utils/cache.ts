import type { RouteRecordRaw } from "vue-router";

// 路由缓存Map，用于存储路由信息，优化查找性能
const routeCache = new Map<string, RouteRecordRaw>();

/**
 * 路由缓存管理模块
 */
export const RouteCache = {
  /**
   * 获取缓存的路由信息
   * @param path 路由路径
   * @returns 路由信息或undefined
   */
  get(path: string): RouteRecordRaw | undefined {
    return routeCache.get(path);
  },

  /**
   * 设置路由缓存
   * @param path 路由路径
   * @param route 路由信息
   */
  set(path: string, route: RouteRecordRaw): void {
    routeCache.set(path, route);
  },

  /**
   * 清空路由缓存
   */
  clear(): void {
    routeCache.clear();
  },

  /**
   * 检查路由是否在缓存中
   * @param path 路由路径
   * @returns 是否在缓存中
   */
  has(path: string): boolean {
    return routeCache.has(path);
  }
};
