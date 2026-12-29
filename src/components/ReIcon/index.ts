import { defineAsyncComponent } from "vue";
import iconifyIconOffline from "./src/iconifyIconOffline";
import iconifyIconOnline from "./src/iconifyIconOnline";
import fontIcon from "./src/iconfont";

/** 本地图标组件 */
const IconifyIconOffline = iconifyIconOffline;
/** 在线图标组件 */
const IconifyIconOnline = iconifyIconOnline;
/**
 * `IconSelect`图标选择器组件
 * 图标选择器仅菜单表单使用，其 `IconJson` 数据量大，改为异步加载避免进入首屏入口 chunk
 */
const IconSelect = defineAsyncComponent(() => import("./src/Select.vue"));
/** `iconfont`组件 */
const FontIcon = fontIcon;

export { IconifyIconOffline, IconifyIconOnline, IconSelect, FontIcon };
