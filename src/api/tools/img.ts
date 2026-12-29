import { http } from "@/utils/http";
import type { ApiAbstract } from "@/utils/http/ApiAbstract";
import { baseUrlApi } from "../utils";
import axios from "axios";
import { Logger } from "@/utils/http/modules/logger";

/** 图片上传响应 */
export interface IImg {
  status: boolean;
  message: string;
  data: IImgData;
}

/** 图片上传响应（兼容旧命名） */
export type Img = IImg;

/** 图片令牌数据 */
export interface IImgData {
  tokens: IImgToken[];
}

/** 图片令牌数据（兼容旧命名） */
export type ImgData = IImgData;

/** 图片令牌 */
export interface IImgToken {
  token: string;
  expired_at: string;
}

/** 图片令牌（兼容旧命名） */
export type ImgToken = IImgToken;

/** 图片上传返回结果 */
export interface IImgReturn {
  status: boolean;
  message: string;
  data: IImgName;
}

/** 图片上传返回结果（兼容旧命名） */
export type ImgReturn = IImgReturn;

/** 图片名称信息 */
export interface IImgName {
  key: string;
  name: string;
  pathname: string;
  origin_name: string;
  size: number;
  mimetype: string;
  extension: string;
  md5: string;
  sha1: string;
  links: ILinks;
}

/** 图片名称信息（兼容旧命名） */
export type ImgName = IImgName;

/** 图片链接信息 */
export interface ILinks {
  url: string;
  html: string;
  bbcode: string;
  markdown: string;
  markdown_with_link: string;
  thumbnail_url: string;
  delete_url: string;
}

/** 图片链接信息（兼容旧命名） */
export type Links = ILinks;

/** 删除图片 */
export const deleteImages = (key: string): Promise<ApiAbstract<unknown>> => {
  return http.request<ApiAbstract<unknown>>(
    "delete",
    baseUrlApi("helloimg/deleteImages"),
    {
      data: key
    }
  );
};

/** 获取上传令牌 */
export const imageTokens = (): Promise<ApiAbstract<IImgData>> => {
  return http.request<ApiAbstract<IImgData>>(
    "post",
    baseUrlApi("helloimg/imageTokens")
  );
};

/** 上传图片 */
export const uploadPost = async (data: FormData): Promise<IImgReturn> => {
  try {
    const req = await imageTokens();
    const token = req?.data?.data?.tokens[0]?.token;

    if (!token) {
      throw new Error("获取上传令牌失败");
    }

    data.append("token", token);
    data.append("album_id", "2054");

    const config = {
      method: "post" as const,
      url: "https://picui.cn/api/v1/upload",
      headers: {
        Accept: "application/json",
        "Content-Type": "multipart/form-data"
      },
      data
    };

    const response = await axios.request<IImgReturn>(config);
    return response.data;
  } catch (error) {
    Logger.error("图片上传失败:", error);
    throw error;
  }
};
