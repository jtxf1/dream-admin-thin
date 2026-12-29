import { isAllEmpty } from "@pureadmin/utils";

/**
 * 路由排序模块
 */
export const RouteSort = {
  /**
   * 处理路由排序等级
   * @param routeInfo 路由信息
   * @returns 是否需要自动设置rank
   */
  handRank(routeInfo: any) {
    const { name, path, parentId, meta } = routeInfo;
    return isAllEmpty(parentId)
      ? isAllEmpty(meta?.rank) ||
        (meta?.rank === 0 && name !== "Home" && path !== "/")
        ? true
        : false
      : false;
  },

  /**
   * 按照路由中meta下的rank等级升序来排序路由
   * @param arr 路由数组
   * @returns 排序后的路由数组
   */
  ascending(arr: any[]) {
    arr.forEach((v, index) => {
      // 当rank不存在时，根据顺序自动创建，首页路由永远在第一位
      if (RouteSort.handRank(v)) v.meta.rank = index + 2;
    });
    return arr.sort(
      (a: { meta: { rank: number } }, b: { meta: { rank: number } }) => {
        return a?.meta.rank - b?.meta.rank;
      }
    );
  }
};
