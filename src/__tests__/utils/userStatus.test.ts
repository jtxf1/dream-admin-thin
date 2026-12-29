import { describe, expect, it } from "vitest";
import { resolveStatusToggle } from "@/views/system/user/utils/status";

describe("resolveStatusToggle", () => {
  it("切换为激活时提交 true、文案为激活、回滚为 false", () => {
    expect(resolveStatusToggle(true)).toEqual({
      newEnabled: true,
      previousEnabled: false,
      actionKey: "common.active"
    });
  });

  it("切换为锁定时提交 false、文案为锁定、回滚为 true", () => {
    expect(resolveStatusToggle(false)).toEqual({
      newEnabled: false,
      previousEnabled: true,
      actionKey: "common.locked"
    });
  });

  it("不再对 v-model 已改写的值二次取反", () => {
    const { newEnabled, actionKey } = resolveStatusToggle(true);
    expect(newEnabled).toBe(true);
    expect(actionKey).toBe("common.active");
  });
});
