import type { RouteRecordRaw } from "vue-router";
import { isProxy, toRaw } from "vue";
import { intersection } from "@pureadmin/utils";
import { RouteCache } from "./cache";

/**
 * 路由工具模块
 */
export const RouteUtil = {
  /**
   * 判断两个数组彼此是否存在相同值
   * @param a 数组a
   * @param b 数组b
   * @returns 是否存在相同值
   */
  isOneOfArray(a: Array<string>, b: Array<string>) {
    return Array.isArray(a) && Array.isArray(b)
      ? intersection(a, b).length > 0
        ? true
        : false
      : true;
  },

  /**
   * 通过指定 `key` 获取父级路径集合，默认 `key` 为 `path`
   * @param value 目标值
   * @param routes 路由数组
   * @param key 查找键
   * @returns 父级路径集合
   */
  getParentPaths<T extends RouteRecordRaw>(
    value: string,
    routes: T[],
    key = "path"
  ): string[] {
    // 深度遍历查找
    function dfs(routes: T[], value: string, parents: string[]): string[] {
      for (let i = 0; i < routes.length; i++) {
        const item = routes[i];
        // 返回父级path
        if (item[key] === value) return parents;
        // children不存在或为空则不递归
        if (!item?.children || !item?.children.length) continue;
        // 往下查找时将当前path入栈
        parents.push(item?.path);

        if (dfs(item?.children as T[], value, parents).length) return parents;
        // 深度遍历查找未找到时当前path 出栈
        parents.pop();
      }
      // 未找到时返回空数组
      return [];
    }

    return dfs(routes, value, []);
  },

  /**
   * 查找对应 `path` 的路由信息（使用缓存优化性能）
   * @param path 路由路径
   * @param routes 路由数组
   * @returns 路由信息或null
   */
  findRouteByPath<T extends RouteRecordRaw>(
    path: string,
    routes: T[]
  ): T | null {
    // 首先检查缓存中是否存在该路由
    if (RouteCache.has(path)) {
      return RouteCache.get(path) as T;
    }

    let res = routes.find(item => item.path == path);
    if (res) {
      const route = isProxy(res) ? toRaw(res) : res;
      // 将找到的路由存入缓存
      RouteCache.set(path, route);
      return route;
    } else {
      for (let i = 0; i < routes.length; i++) {
        if (
          routes[i].children instanceof Array &&
          routes[i].children.length > 0
        ) {
          res = RouteUtil.findRouteByPath(path, routes[i].children as T[]);
          if (res) {
            const route = isProxy(res) ? toRaw(res) : res;
            // 将找到的路由存入缓存
            RouteCache.set(path, route);
            return route;
          }
        }
      }
      return null;
    }
  }
};
