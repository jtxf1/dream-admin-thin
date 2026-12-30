import { beforeEach, describe, expect, it, vi } from "vitest";
import type { IHttpClient } from "@/api/utils";

const { downloadBlobMock } = vi.hoisted(() => ({
  downloadBlobMock: vi.fn()
}));

vi.mock("@/utils/download", () => ({
  downloadBlob: downloadBlobMock
}));

import {
  CRUD,
  baseUrlApi,
  baseUrlAuth,
  baseUrlAvatar,
  baseUrlHello,
  removeUrlPrefix,
  setHttpClient
} from "@/api/utils";

function createMockHttpClient() {
  return {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn()
  };
}

let httpClient: ReturnType<typeof createMockHttpClient>;

beforeEach(() => {
  vi.clearAllMocks();
  httpClient = createMockHttpClient();
  setHttpClient(httpClient as unknown as IHttpClient);
});

describe("URL 工具函数", () => {
  it("拼接各业务前缀", () => {
    expect(baseUrlApi("users")).toBe("/api/users");
    expect(baseUrlAuth("login")).toBe("/auth/login");
    expect(baseUrlAvatar("avatar.png")).toBe("/avatar/avatar.png");
    // 图床绝对地址不再套 /hello 代理，避免拼到已停服的 free.picui.cn 上 404
    expect(baseUrlHello("https://chn.picui.cn/0/2026/12/30/a.png")).toBe(
      "https://chn.picui.cn/0/2026/12/30/a.png"
    );
    expect(baseUrlHello("a.png")).toBe("/hello/a.png");
    expect(baseUrlHello("")).toBe("/hello/");
  });

  it("移除已知前缀并保留未知路径", () => {
    expect(removeUrlPrefix("https://free.picui.cn/a.png")).toBe("a.png");
    expect(removeUrlPrefix("D:/eladmin/a.png")).toBe("/a.png");
    expect(removeUrlPrefix("https://example.com/a.png")).toBe(
      "https://example.com/a.png"
    );
    expect(removeUrlPrefix("")).toBe("");
  });
});

describe("CRUD 封装", () => {
  it("get 按默认前缀发起请求并返回结果", async () => {
    const response = {
      status: 200,
      data: { content: [], totalElements: 0 }
    };
    httpClient.get.mockResolvedValue(response);

    const result = await CRUD.get("users", { params: { page: 0 } });

    expect(result).toBe(response);
    expect(httpClient.get).toHaveBeenCalledWith(
      "/api/users",
      { params: { page: 0 } },
      expect.any(Object)
    );
  });

  it("get 支持自定义 baseUrl", async () => {
    httpClient.get.mockResolvedValue({ status: 200, data: {} });

    await CRUD.get("users", undefined, { baseUrl: "/custom" });

    expect(httpClient.get).toHaveBeenCalledWith(
      "/custom/users",
      undefined,
      expect.any(Object)
    );
  });

  it("post、put、delete 按对应方法发起请求", async () => {
    httpClient.post.mockResolvedValue({ status: 200, data: {} });
    httpClient.put.mockResolvedValue({ status: 200, data: {} });
    httpClient.delete.mockResolvedValue({ status: 200, data: {} });

    await CRUD.post("users", { data: { name: "test" } });
    await CRUD.put("users/1", { data: { name: "test" } });
    await CRUD.delete("users", { data: [1, 2] });

    expect(httpClient.post).toHaveBeenCalledWith(
      "/api/users",
      { data: { name: "test" } },
      expect.any(Object)
    );
    expect(httpClient.put).toHaveBeenCalledWith(
      "/api/users/1",
      { data: { name: "test" } },
      expect.any(Object)
    );
    expect(httpClient.delete).toHaveBeenCalledWith(
      "/api/users",
      { data: [1, 2] },
      expect.any(Object)
    );
  });

  it("download 以 blob 方式请求并触发文件下载", async () => {
    const blob = new Blob(["test"]);
    httpClient.get.mockResolvedValue(blob);

    await CRUD.download("users");

    expect(httpClient.get).toHaveBeenCalledWith(
      "/api/users/download",
      null,
      expect.objectContaining({ responseType: "blob" })
    );
    expect(downloadBlobMock).toHaveBeenCalledWith(
      blob,
      expect.stringMatching(/^users\d+\.xls$/)
    );
  });

  it("请求失败时原样抛出错误，且不在 CRUD 层重复打印日志", async () => {
    const error = new Error("请求失败");
    httpClient.get.mockRejectedValue(error);
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    await expect(CRUD.get("users")).rejects.toBe(error);
    // 错误记录与提示由响应拦截器统一处理
    expect(consoleErrorSpy).not.toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });
});
