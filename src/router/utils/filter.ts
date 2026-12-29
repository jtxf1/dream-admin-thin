import type { RouteComponent } from "vue-router";
import { cloneDeep, storageLocal } from "@pureadmin/utils";
import { userKey, type DataInfo } from "@/utils/auth";
import { RouteUtil } from "./util";

/**
 * 路由过滤模块
 */
export const RouteFilter = {
  /**
   * 过滤meta中showLink为false的菜单
   * @param data 路由数据
   * @returns 过滤后的路由数据
   */
  filterTree(data: RouteComponent[]) {
    const newTree = cloneDeep(data).filter(
      (v: { meta: { showLink: boolean } }) => v.meta?.showLink !== false
    );
    newTree.forEach(
      (v: { children }) =>
        v.children && (v.children = RouteFilter.filterTree(v.children))
    );
    return newTree;
  },

  /**
   * 过滤children长度为0的的目录
   * @param data 路由数据
   * @returns 过滤后的路由数据
   */
  filterChildrenTree(data: RouteComponent[]) {
    const newTree = cloneDeep(data).filter(
      (v: any) => v?.children?.length !== 0
    );
    newTree.forEach(
      (v: { children }) =>
        v.children && (v.children = RouteFilter.filterTree(v.children))
    );
    return newTree;
  },

  /**
   * 从localStorage里取出当前登录用户的角色roles，过滤无权限的菜单
   * @param data 路由数据
   * @returns 过滤后的路由数据
   */
  filterNoPermissionTree<T extends RouteComponent>(data: T[]): T[] {
    const currentRoles =
      storageLocal().getItem<DataInfo<number>>(userKey)?.roles ?? [];
    const newTree = cloneDeep(data).filter((v: any) =>
      RouteUtil.isOneOfArray(v.meta?.roles, currentRoles)
    );
    newTree.forEach(
      (v: any) =>
        v.children &&
        (v.children = RouteFilter.filterNoPermissionTree(v.children))
    );
    return RouteFilter.filterChildrenTree(newTree);
  }
};
