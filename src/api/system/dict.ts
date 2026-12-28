import { http } from "@/utils/http";
import type { ApiAbstract, Page } from "@/utils/http/ApiAbstract";
import { baseUrlApi } from "../utils";

/** 字典信息 */
export interface IDict {
  createBy: string;
  id: number;
  dictDetails: IDictDetail[];
  name: string;
  description: string;
  remark?: string;
  createTime?: Date;
}

/** 字典信息（兼容旧命名） */
export type Dict = IDict;

/** 字典详情 */
export interface IDictDetail {
  id: number;
  dict: IDictSmallDto;
  label: string;
  value: string;
  dictSort: number;
}

/** 字典详情（兼容旧命名） */
export type DictDetail = IDictDetail;

/** 字典精简信息 */
export interface IDictSmallDto {
  id: number;
}

/** 字典精简信息（兼容旧命名） */
export type DictSmallDto = IDictSmallDto;

/** 获取所有字典 */
export const getAllDepts = (): Promise<ApiAbstract<IDict[]>> => {
  return http.request<ApiAbstract<IDict[]>>("get", baseUrlApi("dict/all"));
};

/** 根据字典名称获取字典详情 */
export const getDictDetail = (
  name: string
): Promise<ApiAbstract<Page<IDictDetail>>> => {
  return http.request<ApiAbstract<Page<IDictDetail>>>(
    "get",
    baseUrlApi("dictDetail"),
    {
      params: {
        dictName: name,
        page: 0,
        size: 9999
      }
    }
  );
};
