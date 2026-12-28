import { http } from "@/utils/http";
import type { ApiAbstract, PageQuery } from "@/utils/http/ApiAbstract";
import { baseUrlApi } from "../utils";

/** 菜单信息 */
export interface IMenu {
  id: number;

  children: IMenu[];

  type: number;

  permission: string;

  title: string;

  menuSort: number;

  path: string;

  component: string;

  pid: number;

  parentId?: number;

  subCount: number;

  iframe: number;

  cache: boolean;

  hidden: boolean;

  componentName: string;

  icon: string;

  menuType?: number;

  name?: string;

  rank?: number;

  redirect?: string;

  auths?: string;

  extraIcon?: string;

  enterTransition?: string;

  leaveTransition?: string;

  activePath?: string;

  frameSrc?: string;

  frameLoading?: boolean;

  keepAlive?: boolean;

  hiddenTag?: boolean;

  fixedTag?: boolean;

  showLink?: boolean;

  showParent?: boolean;

  createTime?: Date;
}

/** 菜单信息（兼容旧命名） */
export type Menu = IMenu;

/** 菜单查询条件 */
export interface IMenuQueryCriteria extends PageQuery {
  blurry?: string;
  pid?: number;
  title?: string;
}

/** 菜单查询条件（兼容旧命名） */
export type MenuQueryCriteria = IMenuQueryCriteria;

/** 获取菜单树 */
export const menuTree = (ids: number[]): Promise<ApiAbstract<IMenu[]>> => {
  return http.request<ApiAbstract<IMenu[]>>("get", baseUrlApi("menus/tree"), {
    data: ids
  });
};

/** 构建菜单 */
export const menusBuild = (): Promise<ApiAbstract<IMenu[]>> => {
  return http.request<ApiAbstract<IMenu[]>>("get", baseUrlApi("menus/build"));
};

/** 获取菜单列表 */
export const get = (
  params: number | Partial<IMenuQueryCriteria>
): Promise<ApiAbstract<IMenu[]>> => {
  return http.request<ApiAbstract<IMenu[]>>("get", baseUrlApi("menus"), {
    params
  });
};

/** 添加菜单 */
export const add = (data: Partial<IMenu>): Promise<ApiAbstract<IMenu>> => {
  return http.request<ApiAbstract<IMenu>>("post", baseUrlApi("menus"), {
    data
  });
};

/** 删除菜单 */
export const del = (ids: number[] | number): Promise<ApiAbstract<unknown>> => {
  return http.request<ApiAbstract<unknown>>("delete", baseUrlApi("menus"), {
    data: ids
  });
};

/** 编辑菜单 */
export const edit = (data: Partial<IMenu>): Promise<ApiAbstract<IMenu>> => {
  return http.request<ApiAbstract<IMenu>>("put", baseUrlApi("menus"), {
    data
  });
};

/** 下载菜单数据 */
export const download = (data: Partial<IMenuQueryCriteria>): Promise<Blob> => {
  return http.request<Blob>(
    "get",
    baseUrlApi("menus/download"),
    {
      data
    },
    { responseType: "blob" }
  );
};
