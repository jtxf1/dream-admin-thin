import type { RouteRecordRaw } from "vue-router";
import { cloneDeep } from "@pureadmin/utils";
import { router } from "../index";
import { getConfig } from "@/config";
import { routerArrays } from "@/layout/types";
import { getAsyncRoutes } from "@/api/routes";
import * as Menu from "@/api/system/menu";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { usePermissionStoreHook } from "@/store/modules/permission";
import { useUserStoreHook } from "@/store/modules/user";
import { RouteCache } from "./cache";
import { RouteSort } from "./sort";
import {
  addPathMatch,
  addAsyncRoutes,
  formatFlatteningRoutes
} from "./transform";

/** 处理动态路由（后端返回的路由） */
function handleAsyncRoutes(routeList) {
  // 清空路由缓存，确保路由配置变化时正确更新缓存
  RouteCache.clear();

  if (routeList.length === 0) {
    usePermissionStoreHook().handleWholeMenus(routeList);
  } else {
    formatFlatteningRoutes(addAsyncRoutes(routeList)).map(
      (v: RouteRecordRaw) => {
        // 防止重复添加路由
        if (
          router.options.routes[0].children.some(value => value.path === v.path)
        ) {
          return;
        } else {
          // 切记将路由push到routes后还需要使用addRoute，这样路由才能正常跳转
          router.options.routes[0].children.push(v);
          // 最终路由进行升序
          RouteSort.ascending(router.options.routes[0].children);
          if (!router.hasRoute(v?.name)) router.addRoute(v);
          const flattenRouters: any = router
            .getRoutes()
            .find(n => n.path === "/");
          // 保持router.options.routes[0].children与path为"/"的children一致，防止数据不一致导致异常
          flattenRouters.children = router.options.routes[0].children;
          router.addRoute(flattenRouters);
        }
      }
    );
    usePermissionStoreHook().handleWholeMenus(routeList);
  }
  if (!useMultiTagsStoreHook().getMultiTagsCache) {
    useMultiTagsStoreHook().handleTags("equal", [
      ...routerArrays,
      ...usePermissionStoreHook().flatteningRoutes.filter(
        v => v?.meta?.fixedTag
      )
    ]);
  }
  addPathMatch();
}

/** 初始化路由（`new Promise` 写法防止在异步请求中造成无限循环）*/
function initRouter() {
  if (getConfig()?.CachingAsyncRoutes) {
    // 开启动态路由缓存本地localStorage
    /* const key = "async-routes";
    const asyncRouteList = storageLocal().getItem(key) as any;
    if (asyncRouteList && asyncRouteList?.length > 0) {
      return new Promise(resolve => {
        handleAsyncRoutes(asyncRouteList);
        resolve(router);
      });
    } else {
      return new Promise(resolve => {
        Menu.menusBuild()
          .then(re => {
            handleAsyncRoutes(cloneDeep(re.data));
            storageLocal().setItem(key, re.data);
          })
          .finally(() => {
            resolve(router);
          });
      });
    } */
    return new Promise(resolve => {
      Menu.menusBuild()
        .then(re => {
          handleAsyncRoutes(cloneDeep(re.data));
        })
        .catch(() => {
          useUserStoreHook().logOut();
        })
        .finally(() => {
          resolve(router);
        });
    });
  } else {
    return new Promise(resolve => {
      getAsyncRoutes().then(({ data }) => {
        handleAsyncRoutes(cloneDeep(data));
        resolve(router);
      });
    });
  }
}

export { handleAsyncRoutes, initRouter };
