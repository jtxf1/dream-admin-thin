import { http } from "@/utils/http";
import type { ApiAbstract, Page, PageQuery } from "@/utils/http/ApiAbstract";
import { baseUrlApi } from "../utils";

/** 日志信息 */
export interface ILog {
  /**
   * ID
   */
  id?: number;

  /**
   * 操作用户
   */
  username?: string;

  /**
   * 描述
   */
  description?: string;

  /**
   * 方法名
   */
  method?: string;

  /**
   * 参数
   */
  params?: string;

  /**
   * 日志类型
   */
  logType?: string;

  /**
   * 请求ip
   */
  requestIp?: string;

  /**
   * 地址
   */
  address?: string;

  /**
   * 浏览器
   */
  browser?: string;

  /**
   * 请求耗时
   */
  time?: number;

  /**
   * 创建时间
   */
  createTime?: Date;

  /**
   * 登录时间
   */
  loginTime?: Date;

  /**
   * 异常详细信息
   */
  exception?: string;

  /**
   * 异常详细
   * 注意：TypeScript/JavaScript 中没有原生的 byte[] 类型。
   * 常见做法是使用 Uint8Array 或 string (Base64编码)。
   * 这里使用 Uint8Array 表示。
   */
  exceptionDetail?: Uint8Array;
}

/** 日志信息（兼容旧命名） */
export type Log = ILog;

/** 日志查询条件 */
export interface ILogQueryCriteria extends PageQuery {
  blurry?: string;
  logType?: string;
}

/** 日志查询条件（兼容旧命名） */
export type LogQueryCriteria = ILogQueryCriteria;

/** 慢 SQL 信息 */
export interface IShowSql {
  userHost?: string; //2
  queryTime?: Date; //3
  lockTime?: Date; //4
  rowsSent?: number; //5
  rowsExamined?: number; //6
  db?: string; //7
  lastInsertId?: number; //8
  insertId?: number; //9
  serverId?: number; //0
  sqlText?: string; //11
  threadId?: number; //12
  startTime?: Date | string;
}

/** 慢 SQL 信息（兼容旧命名） */
export type ShowSql = IShowSql;

/** 获取日志列表 */
export const get = (
  params: ILogQueryCriteria | Partial<ILogQueryCriteria>
): Promise<ApiAbstract<Page<ILog>>> => {
  return http.request<ApiAbstract<Page<ILog>>>("get", baseUrlApi("logs"), {
    params
  });
};

/** 查询错误日志详情 */
export const queryErrorLogDetail = (id: number): Promise<ApiAbstract<ILog>> => {
  return http.request<ApiAbstract<ILog>>("get", baseUrlApi("logs/error/" + id));
};

/** 添加日志 */
export const add = (data: Partial<ILog>): Promise<ApiAbstract<ILog>> => {
  return http.request<ApiAbstract<ILog>>("post", baseUrlApi("logs"), {
    data
  });
};

/** 删除日志 */
export const del = (ids: number[] | number): Promise<ApiAbstract<unknown>> => {
  return http.request<ApiAbstract<unknown>>("delete", baseUrlApi("logs"), {
    data: ids
  });
};

/** 清空日志 */
export const delInfo = (): Promise<ApiAbstract<unknown>> => {
  return http.request<ApiAbstract<unknown>>(
    "delete",
    baseUrlApi("logs/del/info")
  );
};

/** 编辑日志 */
export const edit = (data: Partial<ILog>): Promise<ApiAbstract<ILog>> => {
  return http.request<ApiAbstract<ILog>>("put", baseUrlApi("logs"), {
    data
  });
};

/** 下载日志数据 */
export const download = (data: Partial<ILogQueryCriteria>): Promise<Blob> => {
  return http.request<Blob>(
    "get",
    baseUrlApi("logs/download"),
    {
      data
    },
    { responseType: "blob" }
  );
};

/** 获取慢 SQL 列表 */
export const getShowSql = (
  params: PageQuery | Partial<PageQuery>
): Promise<ApiAbstract<Page<IShowSql>>> => {
  return http.request<ApiAbstract<Page<IShowSql>>>(
    "get",
    baseUrlApi("generator/slowLog"),
    {
      params
    }
  );
};
