import { http } from "@/utils/http";
import type { ApiAbstract } from "@/utils/http/ApiAbstract";
import { baseUrlApi } from "../utils";

/** 生成器代码信息 */
export interface IGenerator {
  name: string;
  content: string;
}

/** 生成器代码信息（兼容旧命名） */
export type Generator = IGenerator;

/** 生成器字段配置 */
export interface IGeneratorColumn {
  columnName?: string;
  columnType?: string;
  remark?: string;
  notNull?: boolean;
  listShow?: boolean;
  formShow?: boolean;
  formType?: string;
  queryType?: string;
  dictName?: string;
}

/** 生成器字段配置（兼容旧命名） */
export type GeneratorColumn = IGeneratorColumn;

/** 获取生成器代码 */
export const get = (
  tableName: string | string[],
  type: number
): Promise<ApiAbstract<IGenerator[]>> => {
  const tableNameStr = Array.isArray(tableName) ? tableName[0] : tableName;
  return http.request<ApiAbstract<IGenerator[]>>(
    "post",
    baseUrlApi(`generator/${tableNameStr}/${type}`)
  );
};

/** 保存生成器配置 */
export const put = (
  generators: IGeneratorColumn[]
): Promise<ApiAbstract<IGenerator>> => {
  return http.request<ApiAbstract<IGenerator>>("put", baseUrlApi("generator"), {
    data: generators
  });
};

/** 生成代码 */
export const generate = (
  tableName: string | string[]
): Promise<ApiAbstract<IGenerator>> => {
  const tableNameStr = Array.isArray(tableName) ? tableName[0] : tableName;
  return http.request<ApiAbstract<IGenerator>>(
    "post",
    baseUrlApi(`generator/${tableNameStr}/0`)
  );
};

/** 下载生成器代码 */
export const download = (name: string): Promise<Blob> => {
  return http.request<Blob>(
    "post",
    baseUrlApi("generator/" + name + "/2"),
    {},
    { responseType: "blob" }
  );
};

/** 同步表结构 */
export function sync(tables: string[]): Promise<ApiAbstract<unknown>> {
  return http.request<ApiAbstract<unknown>>(
    "post",
    baseUrlApi("generator/sync"),
    {
      data: tables
    }
  );
}

/** 获取表字段配置 */
export const getColumns = (
  tableName: string | string[]
): Promise<ApiAbstract<IGeneratorColumn[]>> => {
  const tableNameStr = Array.isArray(tableName) ? tableName[0] : tableName;
  return http.request<ApiAbstract<IGeneratorColumn[]>>(
    "get",
    baseUrlApi("generator/columns"),
    { params: { tableName: tableNameStr } }
  );
};

/** 获取生成器配置 */
export const generateConfig = <T>(
  tableName: string | string[]
): Promise<ApiAbstract<T>> => {
  return http.request<ApiAbstract<T>>(
    "get",
    baseUrlApi("genConfig/") + tableName
  );
};

/** 保存生成器配置 */
export const pugGenerateConfig = <T>(data: T): Promise<ApiAbstract<T>> => {
  return http.request<ApiAbstract<T>>("put", baseUrlApi("genConfig"), { data });
};
