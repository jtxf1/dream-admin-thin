import { http } from "@/utils/http";
import { ApiAbstract } from "@/utils/http/ApiAbstract";
import { baseUrlAuth } from "./utils";
import Cookies from "js-cookie";

/** 部门信息 */
export interface IDept {
  id: number;
  name: string;
  parentId: number;
  deptSort: number;
  enabled: boolean;
  createBy?: string;
  createTime?: Date;
  updateBy?: string;
  updateTime?: Date;
}

/** 部门信息（兼容旧命名） */
export type Dept = IDept;

/** 岗位信息 */
export interface IJob {
  id: number;
  name: string;
  jobSort: number;
  enabled: boolean;
  createBy?: string;
  createTime?: Date;
  updateBy?: string;
  updateTime?: Date;
}

/** 岗位信息（兼容旧命名） */
export type Job = IJob;

/** 角色信息 */
export interface IRole {
  id: number;
  name: string;
  roleKey: string;
  roleSort: number;
  enabled: boolean;
  createBy?: string;
  createTime?: Date;
  updateBy?: string;
  updateTime?: Date;
}

/** 角色信息（兼容旧命名） */
export type Role = IRole;

/** 权限信息 */
export interface IAuthority {
  authority: string;
}

/** 权限信息（兼容旧命名） */
export type Authority = IAuthority;

/** 数据范围信息 */
export interface IDataScope {
  scopeName: string;
  scopeType: string;
}

/** 数据范围信息（兼容旧命名） */
export type DataScope = IDataScope;

/** 验证码响应数据 */
export interface IVerifyCodeData {
  img: string;
  uuid: string;
}

/** 验证码响应 */
export class UserResult extends ApiAbstract {
  declare data: IVerifyCodeData;
}

/** 用户详情 */
export interface IUserDetail {
  avatarName?: string;
  avatarPath?: string;
  createTime?: Date;
  dept?: IDept;
  deptId?: number;
  email?: string;
  enabled?: boolean;
  gender?: string;
  id?: number;
  isAdmin?: boolean;
  jobs?: IJob[];
  nickName?: string;
  password?: string;
  phone?: string;
  roles?: IRole[];
  updateBy?: string;
  updateTime?: Date;
  username?: string;
}

/** 用户详情（兼容旧命名） */
export type UserUser = IUserDetail;

/** 登录用户信息 */
export interface IUser {
  authorities?: IAuthority[];
  dataScopes?: IDataScope[];
  roles?: IRole[];
  user?: IUserDetail;
}

/** 登录用户信息（兼容旧命名） */
export type User = IUser;

/** 登录响应数据 */
export interface ILoginResponse {
  token: string;
  user: IUser;
  username: string;
  roles: Array<string>;
}

/** 登录响应数据（兼容旧命名） */
export type LoginResponse = ILoginResponse;

/** 登录响应 */
export class UserLogResult extends ApiAbstract {
  declare data: ILoginResponse;
}

/** 登录请求参数 */
export interface ILoginRequest {
  username: string;
  password: string | false;
  code: string;
  uuid: string;
}

/** 登录请求参数（兼容旧命名） */
export type LoginRequest = ILoginRequest;

/** 用户信息响应数据 */
export interface IUserInfoResponse {
  user: IUserDetail;
  roles: IRole[];
  permissions: string[];
}

/** 用户信息响应数据（兼容旧命名） */
export type UserInfoResponse = IUserInfoResponse;

/** 用户信息响应 */
export class UserInfoResult extends ApiAbstract {
  declare data: IUserInfoResponse;
}

/** 获取验证码 */
export const getCode = (): Promise<UserResult> => {
  return http.request<UserResult>("get", baseUrlAuth("code"));
};

/** 登录 */
export const login = (data?: ILoginRequest): Promise<UserLogResult> => {
  return http.request<UserLogResult>("post", baseUrlAuth("login"), { data });
};

/** 获取用户信息 */
export const userInfo = (): Promise<UserInfoResult> => {
  const token = Cookies.get("token");
  return http.request<UserInfoResult>("get", baseUrlAuth("info"), null, {
    headers: {
      Authorization: token
    }
  });
};

/** 退出登录 */
export const logout = (): Promise<ApiAbstract> => {
  return http.request<ApiAbstract>("delete", baseUrlAuth("logout"));
};
