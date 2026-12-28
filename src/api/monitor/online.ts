import { http } from "@/utils/http";
import type { ApiAbstract, Page, PageQuery } from "@/utils/http/ApiAbstract";
import { baseUrlApi } from "../utils";

/** 在线用户信息 */
export interface IOnline {
  userName: string;
  nickName: string;
  dept: string;
  browser: string;
  ip: string;
  address: string;
  key: string;
  loginTime: Date;
}

/** 在线用户信息（兼容旧命名） */
export type Online = IOnline;

/** 在线用户查询条件 */
export interface IOnlineQueryCriteria extends PageQuery {
  blurry?: string;
  logType?: string;
  username?: string;
}

/** 在线用户查询条件（兼容旧命名） */
export type OnlineQueryCriteria = IOnlineQueryCriteria;

/** 获取在线用户列表 */
export const get = (
  params: IOnlineQueryCriteria | Partial<IOnlineQueryCriteria>
): Promise<ApiAbstract<Page<IOnline>>> => {
  return http.request<ApiAbstract<Page<IOnline>>>(
    "get",
    baseUrlApi("auth/online"),
    {
      params
    }
  );
};

/** 强制下线 */
export const del = (ids: string[] | string): Promise<ApiAbstract<unknown>> => {
  return http.request<ApiAbstract<unknown>>(
    "delete",
    baseUrlApi("auth/online"),
    {
      data: ids
    }
  );
};

/** 下载在线用户数据 */
export const download = (
  data: Partial<IOnlineQueryCriteria>
): Promise<Blob> => {
  return http.request<Blob>(
    "get",
    baseUrlApi("auth/online/download"),
    {
      data
    },
    { responseType: "blob" }
  );
};
