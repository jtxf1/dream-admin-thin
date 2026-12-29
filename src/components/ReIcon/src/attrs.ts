/**
 * 构造 Iconify 图标的渲染属性：统一去掉 outline 并透传剩余 attrs。
 * 在线/离线图标组件原本各自重复这段逻辑，统一在此维护。
 */
export function iconifyAttrs(attrs: any) {
  return {
    "aria-hidden": false,
    style: attrs?.style
      ? Object.assign(attrs.style, { outline: "none" })
      : { outline: "none" },
    ...attrs
  };
}
