import { beforeEach, describe, expect, it, vi } from "vitest";

const { requestMock, getCookieMock } = vi.hoisted(() => ({
  requestMock: vi.fn(),
  getCookieMock: vi.fn(() => "mock-token")
}));

vi.mock("@/utils/http", () => ({
  http: { request: requestMock }
}));

vi.mock("js-cookie", () => ({
  default: { get: getCookieMock }
}));

import { getCode, login, logout, userInfo } from "@/api/login";

beforeEach(() => {
  vi.clearAllMocks();
  getCookieMock.mockReturnValue("mock-token");
});

describe("登录认证 API", () => {
  it("getCode 使用 GET 请求验证码接口", async () => {
    const response = { status: 200, data: { img: "img", uuid: "uuid" } };
    requestMock.mockResolvedValue(response);

    await expect(getCode()).resolves.toBe(response);
    expect(requestMock).toHaveBeenCalledWith("get", "/auth/code");
  });

  it("login 提交登录参数", async () => {
    const payload = {
      username: "admin",
      password: "encrypted-password",
      code: "123456",
      uuid: "uuid"
    };
    requestMock.mockResolvedValue({ status: 200 });

    await login(payload);

    expect(requestMock).toHaveBeenCalledWith("post", "/auth/login", {
      data: payload
    });
  });

  it("userInfo 携带 Cookie 中的 token", async () => {
    requestMock.mockResolvedValue({ status: 200 });

    await userInfo();

    expect(requestMock).toHaveBeenCalledWith("get", "/auth/info", null, {
      headers: { Authorization: "mock-token" }
    });
  });

  it("logout 使用 DELETE 请求登出接口", async () => {
    requestMock.mockResolvedValue({ status: 200 });

    await logout();

    expect(requestMock).toHaveBeenCalledWith("delete", "/auth/logout");
  });
});
