import { http } from "@/utils/http";
import type { ApiAbstract } from "@/utils/http/ApiAbstract";
import { baseUrlApi } from "../utils";

/** CPU 信息 */
export interface ICpuInfo {
  name: string;
  package: string;
  core: string;
  coreNumber: number;
  logic: string;
  used: string;
  idle: string;
}

/** 磁盘信息 */
export interface IDiskInfo {
  total: string;
  available: string;
  used: string;
  usageRate: string;
}

/** 内存信息 */
export interface IMemoryInfo {
  total: string;
  available: string;
  used: string;
  usageRate: string;
}

/** 交换分区信息 */
export interface ISwapInfo {
  total: string;
  used: string;
  available: string;
  usageRate: string;
}

/** 系统信息 */
export interface ISysInfo {
  os: string;
  day: string;
  ip: string;
}

/** GPU 信息 */
export interface IGpuInfo {
  name: string;
  vRam: string;
}

/** 服务器监控信息 */
export interface IMonitor {
  cpu?: ICpuInfo;
  disk?: IDiskInfo;
  memory?: IMemoryInfo;
  swap?: ISwapInfo;
  sys?: ISysInfo;
  time?: string;
  gpu?: IGpuInfo;
}

/** 服务器监控信息（兼容旧命名） */
export type Monitor = IMonitor;

/** 获取服务器监控信息 */
export const getMonitor = (): Promise<ApiAbstract<IMonitor>> => {
  return http.request<ApiAbstract<IMonitor>>("get", baseUrlApi("monitor"));
};
