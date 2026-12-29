import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Cookies from "js-cookie";
import { storageLocal } from "@pureadmin/utils";

const { messageMock } = vi.hoisted(() => ({ messageMock: vi.fn() }));
vi.mock("@/utils/message", () => ({ message: messageMock }));
vi.mock("@/store/modules/user", () => ({ useUserStoreHook: () => ({}) }));

import {
  encryptToken,
  getToken,
  removeToken,
  TokenKey,
  userKey
} from "@/utils/auth";

const fallback = { accessToken: "fallback-token", expires: 9 };

beforeEach(() => {
  messageMock.mockClear();
  vi.spyOn(console, "error").mockImplementation(() => {});
  removeToken();
  storageLocal().removeItem(userKey);
});

afterEach(() => {
  removeToken();
  storageLocal().removeItem(userKey);
  vi.restoreAllMocks();
});

describe("getToken 降级处理", () => {
  it("正常 cookie 解密后返回，不做提示", () => {
    Cookies.set(
      TokenKey,
      JSON.stringify({ accessToken: encryptToken("raw-token"), expires: 123 })
    );

    expect(getToken()).toEqual({ accessToken: "raw-token", expires: 123 });
    expect(messageMock).not.toHaveBeenCalled();
  });

  it("损坏 cookie 时提示一次、清理 cookie 并降级到 localStorage", () => {
    storageLocal().setItem(userKey, fallback);
    Cookies.set(TokenKey, "{broken-json");

    expect(getToken()).toEqual(fallback);
    expect(messageMock).toHaveBeenCalledTimes(1);
    expect(messageMock.mock.calls[0][1]).toMatchObject({
      type: "warning",
      grouping: true
    });
    expect(Cookies.get(TokenKey)).toBeUndefined();

    // 清理后不会重复提示
    expect(getToken()).toEqual(fallback);
    expect(messageMock).toHaveBeenCalledTimes(1);
  });

  it("无 cookie 时按原逻辑降级且不提示", () => {
    storageLocal().setItem(userKey, fallback);

    expect(getToken()).toEqual(fallback);
    expect(messageMock).not.toHaveBeenCalled();
  });
});
