/**
 * v-motion 入场动画预设
 *
 * 统一各页面重复的 `opacity: 0, y: 100` 上移淡入配置，仅 delay 不同。
 * 用法：`v-motion="fadeUpMotion(80)"`，与原先 `:initial` / `:enter` 写法等价。
 */

export interface FadeUpVariants {
  initial: { opacity: number; y: number };
  enter: { opacity: number; y: number; transition: { delay: number } };
}

/** 初始状态（所有页面一致） */
export const fadeUpInitial = { opacity: 0, y: 100 };

/** 入场状态，delay 单位为毫秒，保持各页面原有值不变 */
export const fadeUpEnter = (delay: number) => ({
  opacity: 1,
  y: 0,
  transition: { delay }
});

/** 生成完整的 v-motion variants 对象 */
export function fadeUpMotion(delay = 50): FadeUpVariants {
  return {
    initial: { ...fadeUpInitial },
    enter: fadeUpEnter(delay)
  };
}
