import { afterEach, describe, expect, it, vi } from "vitest";
import { downloadBlob } from "@/utils/download";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("downloadBlob", () => {
  it("创建下载链接并在点击后清理", () => {
    const createObjectURL = vi.fn(() => "blob:mock-url");
    const revokeObjectURL = vi.fn();
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    const appendChild = vi.spyOn(document.body, "appendChild");
    const removeChild = vi.spyOn(document.body, "removeChild");

    vi.stubGlobal("URL", {
      createObjectURL,
      revokeObjectURL
    });

    const blob = new Blob(["test"], { type: "text/plain" });
    downloadBlob(blob, "test.txt");

    const anchor = appendChild.mock.calls[0][0] as HTMLAnchorElement;
    expect(createObjectURL).toHaveBeenCalledWith(blob);
    expect(anchor.href).toContain("blob:mock-url");
    expect(anchor.download).toBe("test.txt");
    expect(click).toHaveBeenCalledTimes(1);
    expect(removeChild).toHaveBeenCalledWith(anchor);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock-url");

    vi.unstubAllGlobals();
  });

  it("不传文件名时不设置 download 属性", () => {
    const appendChild = vi.spyOn(document.body, "appendChild");
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    vi.stubGlobal("URL", {
      createObjectURL: vi.fn(() => "blob:mock-url"),
      revokeObjectURL: vi.fn()
    });

    downloadBlob(new Blob(["test"]));

    const anchor = appendChild.mock.calls[0][0] as HTMLAnchorElement;
    expect(anchor.getAttribute("download")).toBeNull();

    vi.unstubAllGlobals();
  });
});
