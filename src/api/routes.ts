import { http } from "@/utils/http";

/** 动态路由响应数据 */
export interface IAsyncRoutesResult {
  success: boolean;
  data: RouteConfigsTable[];
}

/** 获取动态路由 */
export const getAsyncRoutes = (): Promise<IAsyncRoutesResult> => {
  return http.request<IAsyncRoutesResult>("get", "/get-async-routes");
};
