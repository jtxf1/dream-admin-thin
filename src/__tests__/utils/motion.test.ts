import { describe, expect, it } from "vitest";
import { fadeUpEnter, fadeUpInitial, fadeUpMotion } from "@/utils/motion";

describe("fadeUpMotion", () => {
  it("生成与原有内联配置一致的 initial/enter", () => {
    expect(fadeUpInitial).toEqual({ opacity: 0, y: 100 });
    expect(fadeUpEnter(80)).toEqual({
      opacity: 1,
      y: 0,
      transition: { delay: 80 }
    });
    expect(fadeUpMotion(120)).toEqual({
      initial: { opacity: 0, y: 100 },
      enter: { opacity: 1, y: 0, transition: { delay: 120 } }
    });
  });

  it("默认 delay 与 Motion 组件默认值一致", () => {
    expect(fadeUpMotion().enter.transition.delay).toBe(50);
  });

  it("每次调用返回独立对象，避免共享引用", () => {
    const a = fadeUpMotion(80);
    const b = fadeUpMotion(160);
    a.initial.opacity = 1;
    expect(b.initial.opacity).toBe(0);
  });
});
