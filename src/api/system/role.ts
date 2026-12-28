import { http } from "@/utils/http";
import type { ApiAbstract, Page, PageQuery } from "@/utils/http/ApiAbstract";
import { baseUrlApi } from "../utils";
import type { IUser } from "./user";

/** 菜单信息 */
export interface IMenu {
  id: number;
  name: string;
  path: string;
  component?: string;
  icon?: string;
  sort?: number;
  parentId?: number;
  children?: IMenu[];
}

/** 菜单信息（兼容旧命名） */
export type Menu = IMenu;

/** 角色关联的部门信息 */
export interface IDept {
  id: number | string;
}

/** 角色关联的部门信息（兼容旧命名） */
export type Dept = IDept;

/** 角色信息 */
export interface IRole {
  id: number;
  /**
   * 用户
   */
  users: IUser[];
  /**
   * 菜单
   */
  menus: IMenu[];
  /**
   * 部门
   */
  depts: IDept[];
  /**
   * 名称
   */
  name: string;
  /**
   * 数据权限，全部 、 本级 、 自定义
   */
  dataScope: string;
  /**
   * 级别，数值越小，级别越大
   */
  level: number;
  /**
   * 描述
   */
  description: string;
}

/** 角色信息（兼容旧命名） */
export type Role = IRole;

/** 角色查询条件 */
export interface IRoleQueryCriteria extends PageQuery {
  blurry?: string;
  createTime?: Date[];
}

/** 角色查询条件（兼容旧命名） */
export type RoleQueryCriteria = IRoleQueryCriteria;

/** 菜单编辑参数 */
export interface IEditMenuParams {
  id: number;
  menus: IMenu[];
}

/** 菜单编辑参数（兼容旧命名） */
export type EditMenuParams = IEditMenuParams;

/** 角色级别响应 */
export interface ILevelResponse {
  level: number;
}

/** 角色级别响应（兼容旧命名） */
export type LevelResponse = ILevelResponse;

/** 获取所有角色 */
export const getAll = (data: Partial<IRoleQueryCriteria>): Promise<IRole[]> => {
  return http.request<IRole[]>("get", baseUrlApi("roles/all"), {
    data
  });
};

/** 获取角色列表 */
export const get = (
  params?: number | Partial<IRoleQueryCriteria>
): Promise<ApiAbstract<Page<IRole>>> => {
  return http.request<ApiAbstract<Page<IRole>>>("get", baseUrlApi("roles"), {
    params
  });
};

/** 获取角色级别 */
export const getLevel = (): Promise<ApiAbstract<ILevelResponse>> => {
  return http.request<ApiAbstract<ILevelResponse>>(
    "get",
    baseUrlApi("roles/level")
  );
};

/** 编辑角色菜单 */
export const editMenu = (
  data: IEditMenuParams
): Promise<ApiAbstract<unknown>> => {
  return http.request<ApiAbstract<unknown>>("put", baseUrlApi("roles/menu"), {
    data
  });
};

/** 添加角色 */
export const add = (data: Partial<IRole>): Promise<ApiAbstract<IRole>> => {
  return http.request<ApiAbstract<IRole>>("post", baseUrlApi("roles"), {
    data
  });
};

/** 删除角色 */
export const del = (ids: number[] | number): Promise<ApiAbstract<unknown>> => {
  return http.request<ApiAbstract<unknown>>("delete", baseUrlApi("roles"), {
    data: Array.isArray(ids) ? ids : [ids]
  });
};

/** 编辑角色 */
export const edit = (data: Partial<IRole>): Promise<ApiAbstract<IRole>> => {
  return http.request<ApiAbstract<IRole>>("put", baseUrlApi("roles"), {
    data
  });
};

/** 设置角色菜单 */
export const menus = (data: IEditMenuParams): Promise<ApiAbstract<unknown>> => {
  return http.request<ApiAbstract<unknown>>("put", baseUrlApi("roles/menu"), {
    data
  });
};

/** 下载角色数据 */
export const download = (data: Partial<IRoleQueryCriteria>): Promise<Blob> => {
  return http.request<Blob>(
    "get",
    baseUrlApi("roles/download"),
    {
      data
    },
    { responseType: "blob" }
  );
};
