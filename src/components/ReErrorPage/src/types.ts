import type { Component } from "vue";

export interface IReErrorPageProps {
  /** 状态插图组件 */
  svg: Component;
  /** 标题 */
  title: string;
  /** 说明文案 */
  message: string;
  /** 返回按钮文案，默认使用 common.backHome */
  backText?: string;
}

export interface IReErrorPageEmits {
  back: [];
}
