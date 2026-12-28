import { http } from "@/utils/http";
import { PageQuery, type ApiAbstract } from "@/utils/http/ApiAbstract";
import { baseUrlApi } from "../utils";
import type { Menu } from "./role";

/** 部门信息 */
export interface IDept {
  createBy: string;
  createTime: Date;
  deptSort: number;
  enabled: boolean;
  hasChildren: boolean;
  children: IDept[];
  id: number;
  pid: number;
  status: number;
  label: string;
  leaf: boolean;
  name: string;
  subCount: number;
  updateBy: string;
  updateTime: Date;
  menus: Menu[];
}

/** 部门信息（兼容旧命名） */
export type Dept = IDept;

/** 部门查询条件 */
export class DeptQueryCriteria extends PageQuery {
  name: string;
  enabled: boolean;
  pid: string | number;
  pidIsNull: boolean;
}

/** 获取部门列表 */
export const getDepts = (
  params: DeptQueryCriteria | Partial<DeptQueryCriteria>
): Promise<ApiAbstract<IDept[]>> => {
  return http.request<ApiAbstract<IDept[]>>("get", baseUrlApi("dept"), {
    params
  });
};

/** 获取部门树 */
export const getDeptTree = (
  params?: DeptQueryCriteria | Partial<DeptQueryCriteria>
): Promise<ApiAbstract<IDept[]>> => {
  return http.request<ApiAbstract<IDept[]>>("get", baseUrlApi("dept/treeAll"), {
    params
  });
};

/** 获取上级部门 */
export const getDeptSuperior = (
  ids: number | number[]
): Promise<ApiAbstract<IDept[]>> => {
  const data = Array.isArray(ids) ? ids : [ids];
  return http.request<ApiAbstract<IDept[]>>(
    "post",
    baseUrlApi("dept/superior"),
    {
      data
    }
  );
};

/** 添加部门 */
export const add = (data: Partial<IDept>): Promise<ApiAbstract<IDept>> => {
  return http.request<ApiAbstract<IDept>>("post", baseUrlApi("dept"), {
    data
  });
};

/** 删除部门 */
export const del = (ids: number[] | number): Promise<ApiAbstract<unknown>> => {
  return http.request<ApiAbstract<unknown>>("delete", baseUrlApi("dept"), {
    data: Array.isArray(ids) ? ids : [ids]
  });
};

/** 编辑部门 */
export const edit = (data: Partial<IDept>): Promise<ApiAbstract<IDept>> => {
  return http.request<ApiAbstract<IDept>>("put", baseUrlApi("dept"), {
    data
  });
};

/** 下载部门数据 */
export const download = (data: Partial<DeptQueryCriteria>): Promise<Blob> => {
  return http.request<Blob>(
    "get",
    baseUrlApi("dept/download"),
    {
      data
    },
    { responseType: "blob" }
  );
};
