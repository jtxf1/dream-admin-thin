import { describe, expect, it } from "vitest";
import { lengthRule, requiredRule } from "@/utils/formRules";

describe("formRules", () => {
  it("生成必填规则", () => {
    expect(requiredRule("必填")).toEqual({
      required: true,
      message: "必填",
      trigger: "blur"
    });
    expect(requiredRule("必填", "input")).toEqual({
      required: true,
      message: "必填",
      trigger: "input"
    });
  });

  it("生成长度规则", () => {
    expect(lengthRule(6, 18, "长度不合法", "change")).toEqual({
      min: 6,
      max: 18,
      message: "长度不合法",
      trigger: "change"
    });
  });
});
