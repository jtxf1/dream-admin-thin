import { describe, expect, it } from "vitest";
import { resolveStatusTag } from "@/components/ReStatusTag/src/utils";
import type { IStatusTagOption } from "@/components/ReStatusTag/src/types";

const defaults = {
  label: "未知",
  type: "info" as const,
  effect: "light" as const
};

const options: IStatusTagOption[] = [
  { value: true, label: "启用", type: "success" },
  { value: false, label: "停用", type: "danger" },
  { value: "INFO", label: "信息", type: "success", effect: "plain" }
];

describe("resolveStatusTag", () => {
  it("命中布尔状态映射时返回对应配置", () => {
    expect(resolveStatusTag(true, options, defaults)).toEqual({
      label: "启用",
      type: "success",
      effect: "light",
      size: undefined
    });
    expect(resolveStatusTag(false, options, defaults)).toEqual({
      label: "停用",
      type: "danger",
      effect: "light",
      size: undefined
    });
  });

  it("命中字符串状态映射时保留自定义 effect", () => {
    expect(resolveStatusTag("INFO", options, defaults)).toEqual({
      label: "信息",
      type: "success",
      effect: "plain",
      size: undefined
    });
  });

  it("未命中映射时回退默认配置", () => {
    expect(resolveStatusTag("UNKNOWN", options, defaults)).toEqual(defaults);
    expect(resolveStatusTag(undefined, options, defaults)).toEqual(defaults);
  });
});
