import { beforeEach, describe, expect, it, vi } from "vitest";

const { getDictDetail } = vi.hoisted(() => ({ getDictDetail: vi.fn() }));
vi.mock("@/api/system/dict", () => ({ getDictDetail }));

import { useDictOptions } from "@/hooks/useDictOptions";

describe("useDictOptions", () => {
  beforeEach(() => {
    getDictDetail.mockReset();
  });

  it("加载字典明细并映射为 {label, value}", async () => {
    getDictDetail.mockResolvedValue({
      data: {
        content: [
          { label: "启用", value: "true" },
          { label: "停用", value: "false" }
        ]
      }
    });

    const { details, dictOptions, loading, load } = useDictOptions();
    const result = await load("job_status");

    expect(getDictDetail).toHaveBeenCalledWith("job_status");
    expect(result).toHaveLength(2);
    expect(details.value[0].label).toBe("启用");
    expect(dictOptions.value).toEqual([
      { label: "启用", value: "true" },
      { label: "停用", value: "false" }
    ]);
    expect(loading.value).toBe(false);
  });

  it("兼容 dictLabel / dictValue 字段", async () => {
    getDictDetail.mockResolvedValue({
      data: { content: [{ dictLabel: "是", dictValue: 1 }] }
    });
    const { dictOptions, load } = useDictOptions();
    await load("yes_no");
    expect(dictOptions.value).toEqual([{ label: "是", value: 1 }]);
  });

  it("加载失败时清空明细并回调 onError", async () => {
    const error = new Error("network");
    getDictDetail.mockRejectedValue(error);
    const onError = vi.fn();

    const { details, loading, load } = useDictOptions({ onError });
    const result = await load("job_status");

    expect(onError).toHaveBeenCalledWith(error);
    expect(details.value).toEqual([]);
    expect(result).toEqual([]);
    expect(loading.value).toBe(false);
  });
});
