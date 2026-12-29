import { beforeEach, describe, expect, it, vi } from "vitest";

const { downloadBlobMock, messageMock, tMock } = vi.hoisted(() => ({
  downloadBlobMock: vi.fn(),
  messageMock: vi.fn(),
  tMock: (key: string) => key
}));

vi.mock("vue-i18n", () => ({
  useI18n: () => ({ t: tMock })
}));

vi.mock("@/utils/download", () => ({
  downloadBlob: downloadBlobMock
}));

vi.mock("@/utils/message", () => ({
  message: messageMock
}));

import { useBlobExport } from "@/hooks/useBlobExport";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useBlobExport", () => {
  it("下载成功后保存文件并提示", async () => {
    const blob = new Blob(["x"]);
    const downloadFn = vi.fn().mockResolvedValue(blob);
    const { exportClick } = useBlobExport(downloadFn, {
      fileName: name => `${name}.zip`
    });

    await exportClick("code");

    expect(downloadFn).toHaveBeenCalledWith("code");
    expect(downloadBlobMock).toHaveBeenCalledWith(blob, "code.zip");
    expect(messageMock).toHaveBeenCalledWith("common.messages.exportSuccess", {
      type: "success"
    });
  });

  it("下载失败时输出自定义错误提示", async () => {
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    const downloadFn = vi.fn().mockRejectedValue(new Error("failed"));
    const { exportClick } = useBlobExport(downloadFn, {
      failedText: error => `导出失败:${(error as Error).message}`
    });

    await exportClick();

    expect(messageMock).toHaveBeenCalledWith("导出失败:failed", {
      type: "error"
    });
    consoleErrorSpy.mockRestore();
  });
});
