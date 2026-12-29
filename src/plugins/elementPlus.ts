// 按需引入 element-plus（仅注册项目实际使用的组件，完整清单见文件末尾注释）
import type { App, Component } from "vue";
import {
  ElAlert,
  ElAvatar,
  ElBacktop,
  ElBadge,
  ElBreadcrumb,
  ElBreadcrumbItem,
  ElButton,
  ElCard,
  ElCascader,
  ElCheckbox,
  ElCheckboxGroup,
  ElCol,
  ElCollapse,
  ElCollapseItem,
  ElConfigProvider,
  ElDatePicker,
  ElDescriptions,
  ElDescriptionsItem,
  ElDialog,
  ElDivider,
  ElDropdown,
  ElDropdownItem,
  ElDropdownMenu,
  ElEmpty,
  ElForm,
  ElFormItem,
  ElIcon,
  ElImage,
  ElInput,
  ElInputNumber,
  ElLink,
  ElMenu,
  ElMenuItem,
  ElSubMenu,
  ElPagination,
  ElPopconfirm,
  ElPopover,
  ElRadio,
  ElRadioButton,
  ElRadioGroup,
  ElRow,
  ElScrollbar,
  ElSelect,
  ElOption,
  ElSpace,
  ElSwitch,
  ElTabs,
  ElTabPane,
  ElTag,
  ElText,
  ElTooltip,
  ElTree,
  ElUpload,
  /** 插件：指令与全局属性对象 */
  ElLoading, // v-loading 指令
  ElMessage, // $message 全局属性对象 globalProperties
  ElMessageBox, // $msgbox、$alert、$confirm、$prompt 全局属性对象 globalProperties
  ElNotification // $notify 全局属性对象 globalProperties
} from "element-plus";

const components = [
  ElAlert,
  ElAvatar,
  ElBacktop,
  ElBadge,
  ElBreadcrumb,
  ElBreadcrumbItem,
  ElButton,
  ElCard,
  ElCascader,
  ElCheckbox,
  ElCheckboxGroup,
  ElCol,
  ElCollapse,
  ElCollapseItem,
  ElConfigProvider,
  ElDatePicker,
  ElDescriptions,
  ElDescriptionsItem,
  ElDialog,
  ElDivider,
  ElDropdown,
  ElDropdownItem,
  ElDropdownMenu,
  ElEmpty,
  ElForm,
  ElFormItem,
  ElIcon,
  ElImage,
  ElInput,
  ElInputNumber,
  ElLink,
  ElMenu,
  ElMenuItem,
  ElSubMenu,
  ElPagination,
  ElPopconfirm,
  ElPopover,
  ElRadio,
  ElRadioButton,
  ElRadioGroup,
  ElRow,
  ElScrollbar,
  ElSelect,
  ElOption,
  ElSpace,
  ElSwitch,
  ElTabs,
  ElTabPane,
  ElTag,
  ElText,
  ElTooltip,
  ElTree,
  ElUpload
];

const plugins = [ElLoading, ElMessage, ElMessageBox, ElNotification];

/** 按需引入`element-plus` */
export function useElementPlus(app: App) {
  // 全局注册组件
  components.forEach((component: Component) => {
    app.component(component.name, component);
  });
  // 全局注册插件
  plugins.forEach(plugin => {
    app.use(plugin);
  });
}

/**
 * 完整组件清单（当前项目中无模板标签使用，故未注册，避免全量引入带来的体积与样式开销）。
 * 新增 `el-xxx` 标签时，把对应 `ElXxx` 加入上方 import 与 components 即可。
 * 导出来源：https://github.com/element-plus/element-plus/blob/dev/packages/element-plus/component.ts#L111-L211
 *
 * ElAffix, ElAutocomplete, ElAutoResizer, ElAnchor, ElAnchorLink, ElButtonGroup,
 * ElCalendar, ElCarousel, ElCarouselItem, ElCascaderPanel, ElCheckTag,
 * ElCheckboxButton, ElCollapseTransition, ElColorPicker, ElContainer, ElAside,
 * ElFooter, ElHeader, ElMain, ElDrawer, ElImageViewer, ElMenuItemGroup,
 * ElPageHeader, ElPopper, ElProgress, ElRate, ElResult, ElOptionGroup, ElSelectV2,
 * ElSkeleton, ElSkeletonItem, ElSlider, ElStatistic, ElCountdown, ElSteps, ElStep,
 * ElTable, ElTableColumn, ElTableV2, ElTimePicker, ElTimeSelect, ElTimeline,
 * ElTimelineItem, ElTransfer, ElTreeSelect, ElTreeV2, ElWatermark, ElTour,
 * ElTourStep, ElSegmented
 *
 * 未注册的插件：ElInfiniteScroll、ElPopoverDirective。
 */
