import { http } from "@/utils/http";
import type { ApiAbstract } from "@/utils/http/ApiAbstract";
import { baseUrlApi } from "../utils";

/** 文件上传 */
export const formUpload = <T = unknown>(
  data: FormData,
  url: string
): Promise<ApiAbstract<T>> => {
  return http.request<ApiAbstract<T>>(
    "post",
    baseUrlApi(url),
    { data },
    {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    }
  );
};
