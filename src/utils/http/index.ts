/**
 * HTTP请求工具类
 * 基于Axios的封装，提供统一的请求拦截、响应处理、错误处理等功能
 */
import Axios, { type AxiosInstance, type AxiosRequestConfig } from "axios";
import type {
  PureHttpRequestConfig,
  RequestMethods
} from "@/utils/http/modules/types";
import {
  debounce,
  isDebounceCanceledError,
  type DebounceFunction
} from "./modules/debounce";
import {
  setupRequestInterceptor,
  setupResponseInterceptor
} from "./modules/interceptors";
import { Logger } from "./modules/logger";
import { REQUEST_DEBOUNCE_WAIT } from "@/config/constants";

// 禁用跨域请求时携带凭证
Axios.defaults.withCredentials = false;

/**
 * 防抖配置类型
 */
export interface DebounceConfig {
  wait: number;
  enabled: boolean;
  merge: boolean;
}

/**
 * 防抖延迟配置类型
 */
export interface DebounceWaitConfig {
  [key: string]: number;
  get: number;
  post: number;
  put: number;
  delete: number;
  patch: number;
  head: number;
  options: number;
}

/**
 * 默认请求配置
 * 相关配置请参考：www.axios-js.com/zh-cn/docs/#axios-request-config-1
 */
const defaultConfig: AxiosRequestConfig = {
  // 请求超时时间
  timeout: 10000,
  withCredentials: false,
  headers: {
    Accept: "application/json, text/plain, */*",
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest"
  },
  // 数组格式参数序列化（https://github.com/axios/axios/issues/5142）
  paramsSerializer: {
    serialize: (params: Record<string, unknown>) => {
      const arr: string[] = [];
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null) {
          // 逗号保持原样（如 sort=id,asc、deptIds=2,17），避免后端按 %2C 解析异常
          const value = encodeURIComponent(String(params[key])).replace(
            /%2C/gi,
            ","
          );
          arr.push(`${encodeURIComponent(key)}=${value}`);
        }
      });
      return arr.join("&");
    }
  }
};

/**
 * HTTP请求核心类
 * 提供请求拦截、响应拦截、统一错误处理等功能
 */
class PureHttp {
  /** 保存当前`Axios`实例对象 */
  private static axiosInstance: AxiosInstance = Axios.create(defaultConfig);

  /** 防抖请求映射表 */
  private static debounceMap: Map<
    string,
    DebounceFunction<() => Promise<unknown>>
  > = new Map();

  /** 进行中的请求映射表（用于请求合并） */
  private static pendingRequests: Map<string, Promise<unknown>> = new Map();

  /**
   * 发送请求并按响应拦截器约定返回业务数据类型
   * Axios 的 request 泛型返回 AxiosResponse，而项目响应拦截器已解包为 response.data，
   * 此处集中封装类型转换，避免调用处散落 any 断言。
   */
  private static requestWithType<T>(config: PureHttpRequestConfig): Promise<T> {
    return PureHttp.axiosInstance.request(config) as unknown as Promise<T>;
  }

  /** 全局防抖开关 */
  private static globalDebounceEnabled = true;

  /** 防抖默认配置 */
  private static readonly defaultDebounceConfig: DebounceConfig = {
    wait: REQUEST_DEBOUNCE_WAIT,
    enabled: true,
    merge: true
  };

  /** 防抖延迟配置（根据请求类型） */
  private static readonly debounceWaitConfig: DebounceWaitConfig = {
    get: 500,
    post: 800,
    put: 800,
    delete: 800,
    patch: 800,
    head: 500,
    options: 500
  };

  /**
   * 构造函数
   * 初始化请求拦截器和响应拦截器
   */
  constructor() {
    this.setupInterceptors();
  }

  /**
   * 设置拦截器
   */
  private setupInterceptors(): void {
    setupRequestInterceptor(PureHttp.axiosInstance);
    setupResponseInterceptor(PureHttp.axiosInstance);
  }

  /**
   * 生成请求唯一键
   * @param method - 请求方法
   * @param url - 请求URL
   * @param param - 请求参数
   * @returns 请求唯一键
   */
  private static generateRequestKey(
    method: RequestMethods,
    url: string,
    param?: AxiosRequestConfig
  ): string {
    const paramsStr = param ? JSON.stringify(param) : "";
    return `${method}:${url}:${paramsStr}`;
  }

  /**
   * 通用请求工具函数
   * @template T - 响应数据类型
   * @param method - 请求方法
   * @param url - 请求URL
   * @param param - 请求参数
   * @param axiosConfig - 额外的Axios配置
   * @returns 响应数据Promise
   */
  public request<T>(
    method: RequestMethods,
    url: string,
    param?: AxiosRequestConfig,
    axiosConfig?: PureHttpRequestConfig
  ): Promise<T> {
    const config: PureHttpRequestConfig = {
      method,
      url,
      ...param,
      ...axiosConfig
    };

    // 获取防抖配置
    const debounceConfig: DebounceConfig = {
      ...PureHttp.defaultDebounceConfig,
      ...config.debounce,
      wait: config.debounce?.wait || PureHttp.debounceWaitConfig[method] || 500
    };

    // 生成请求唯一键
    const requestKey = PureHttp.generateRequestKey(method, url, param);

    // 如果启用防抖（同时考虑全局开关）
    if (debounceConfig.enabled && PureHttp.globalDebounceEnabled) {
      // 检查是否有进行中的相同请求（用于请求合并）
      if (debounceConfig.merge && PureHttp.pendingRequests.has(requestKey)) {
        Logger.logDebounce(`合并相同请求 ${requestKey}`);
        return PureHttp.pendingRequests.get(requestKey) as Promise<T>;
      }

      // 取消之前的相同请求
      PureHttp.cancelPreviousRequest(requestKey);

      // 创建并执行防抖请求
      const resultPromise = PureHttp.createDebouncedRequest<T>(
        requestKey,
        config,
        debounceConfig
      );

      // 如果启用请求合并，保存到进行中请求映射表
      if (debounceConfig.merge) {
        PureHttp.pendingRequests.set(requestKey, resultPromise);
      }

      // 内部观察一次取消错误：被取消时 pendingRequests 中的 Promise 会被 reject，
      // 避免无消费方的场景产生 unhandledrejection；不改变对调用方的 reject 语义
      void resultPromise.catch(error => {
        if (isDebounceCanceledError(error)) return;
        // 非取消错误由拦截器统一记录、由调用方处理，此处不重复上报
      });

      return resultPromise;
    }

    // 直接执行请求，不使用防抖；错误由响应拦截器统一记录
    const requestPromise = PureHttp.requestWithType<T>(config);

    Logger.info(`直接执行请求 ${method} ${url}`);
    return requestPromise;
  }

  /**
   * 取消之前的相同请求
   * @param requestKey - 请求唯一键
   */
  private static cancelPreviousRequest(requestKey: string): void {
    if (PureHttp.debounceMap.has(requestKey)) {
      const existingDebounce = PureHttp.debounceMap.get(requestKey);
      if (existingDebounce) {
        existingDebounce.cancel();
        Logger.logDebounce(`取消之前的防抖请求 ${requestKey}`);
      }
    }
  }

  /**
   * 创建防抖请求
   * @template T - 响应数据类型
   * @param requestKey - 请求唯一键
   * @param config - 请求配置
   * @param debounceConfig - 防抖配置
   * @returns 响应数据Promise
   */
  private static createDebouncedRequest<T>(
    requestKey: string,
    config: PureHttpRequestConfig,
    debounceConfig: DebounceConfig
  ): Promise<T> {
    // 创建新的防抖函数
    const debouncedRequest = debounce((): Promise<T> => {
      // 执行实际请求
      const requestPromise = PureHttp.requestWithType<T>(config);

      // 请求完成后清理防抖/合并映射表；错误由拦截器统一记录，此处不重复上报
      void requestPromise
        .catch(() => {})
        .finally(() => {
          PureHttp.debounceMap.delete(requestKey);
          if (debounceConfig.merge) {
            PureHttp.pendingRequests.delete(requestKey);
          }
        });

      return requestPromise;
    }, debounceConfig.wait);

    // 保存到映射表
    PureHttp.debounceMap.set(requestKey, debouncedRequest);

    // 执行防抖请求
    return debouncedRequest();
  }

  /**
   * 单独抽离的`post`工具函数
   * @template T - 响应数据类型
   * @template P - 请求参数类型
   * @param url - 请求URL
   * @param params - 请求参数
   * @param config - 额外的Axios配置
   * @returns 响应数据Promise
   */
  public post<T, P>(
    url: string,
    params?: AxiosRequestConfig<P>,
    config?: PureHttpRequestConfig
  ): Promise<T> {
    return this.request<T>("post", url, params, config);
  }

  /**
   * 单独抽离的`get`工具函数
   * @template T - 响应数据类型
   * @template P - 请求参数类型
   * @param url - 请求URL
   * @param params - 请求参数
   * @param config - 额外的Axios配置
   * @returns 响应数据Promise
   */
  public get<T, P>(
    url: string,
    params?: AxiosRequestConfig<P>,
    config?: PureHttpRequestConfig
  ): Promise<T> {
    return this.request<T>("get", url, params, config);
  }

  /**
   * 单独抽离的`put`工具函数
   * @template T - 响应数据类型
   * @template P - 请求参数类型
   * @param url - 请求URL
   * @param params - 请求参数
   * @param config - 额外的Axios配置
   * @returns 响应数据Promise
   */
  public put<T, P>(
    url: string,
    params?: AxiosRequestConfig<P>,
    config?: PureHttpRequestConfig
  ): Promise<T> {
    return this.request<T>("put", url, params, config);
  }

  /**
   * 单独抽离的`delete`工具函数
   * @template T - 响应数据类型
   * @template P - 请求参数类型
   * @param url - 请求URL
   * @param params - 请求参数
   * @param config - 额外的Axios配置
   * @returns 响应数据Promise
   */
  public delete<T, P>(
    url: string,
    params?: AxiosRequestConfig<P>,
    config?: PureHttpRequestConfig
  ): Promise<T> {
    return this.request<T>("delete", url, params, config);
  }

  /**
   * 设置全局防抖开关
   * @param enabled - 是否启用防抖
   */
  public static setGlobalDebounceEnabled(enabled: boolean): void {
    PureHttp.globalDebounceEnabled = enabled;
    Logger.info(`全局防抖开关已${enabled ? "启用" : "禁用"}`);
  }

  /**
   * 获取全局防抖开关状态
   * @returns 当前全局防抖开关状态
   */
  public static getGlobalDebounceEnabled(): boolean {
    return PureHttp.globalDebounceEnabled;
  }

  /**
   * 清除所有防抖请求
   */
  public static clearDebounceRequests(): void {
    PureHttp.debounceMap.forEach(debounceFn => {
      debounceFn.cancel();
    });
    PureHttp.debounceMap.clear();
    PureHttp.pendingRequests.clear();
    Logger.info("已清除所有防抖请求");
  }
}

/**
 * HTTP请求实例
 * 全局使用的HTTP请求工具
 */
export const http = new PureHttp();
