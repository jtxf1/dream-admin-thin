import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { OptionsType } from "@/components/ReSegmented";

const useMenuTypeOptions = () => {
  const { t } = useI18n();
  return computed<Array<OptionsType>>(() => [
    {
      label: t("pages.system.menu.options.menuType.menu"),
      value: 0
    },
    {
      label: t("pages.system.menu.options.menuType.iframe"),
      value: 1
    },
    {
      label: t("pages.system.menu.options.menuType.external"),
      value: 2
    },
    {
      label: t("pages.system.menu.options.menuType.button"),
      value: 3
    }
  ]);
};

const useShowLinkOptions = () => {
  const { t } = useI18n();
  return computed<Array<OptionsType>>(() => [
    {
      label: t("pages.system.menu.options.showLink.show"),
      tip: t("pages.system.menu.options.showLink.showTip"),
      value: true
    },
    {
      label: t("pages.system.menu.options.showLink.hide"),
      tip: t("pages.system.menu.options.showLink.hideTip"),
      value: false
    }
  ]);
};

const useFixedTagOptions = () => {
  const { t } = useI18n();
  return computed<Array<OptionsType>>(() => [
    {
      label: t("pages.system.menu.options.fixedTag.fixed"),
      tip: t("pages.system.menu.options.fixedTag.fixedTip"),
      value: true
    },
    {
      label: t("pages.system.menu.options.fixedTag.unfixed"),
      tip: t("pages.system.menu.options.fixedTag.unfixedTip"),
      value: false
    }
  ]);
};

const useKeepAliveOptions = () => {
  const { t } = useI18n();
  return computed<Array<OptionsType>>(() => [
    {
      label: t("pages.system.menu.options.keepAlive.cache"),
      tip: t("pages.system.menu.options.keepAlive.cacheTip"),
      value: true
    },
    {
      label: t("pages.system.menu.options.keepAlive.noCache"),
      tip: t("pages.system.menu.options.keepAlive.noCacheTip"),
      value: false
    }
  ]);
};

const useHiddenTagOptions = () => {
  const { t } = useI18n();
  return computed<Array<OptionsType>>(() => [
    {
      label: t("pages.system.menu.options.hiddenTag.allow"),
      tip: t("pages.system.menu.options.hiddenTag.allowTip"),
      value: false
    },
    {
      label: t("pages.system.menu.options.hiddenTag.forbid"),
      tip: t("pages.system.menu.options.hiddenTag.forbidTip"),
      value: true
    }
  ]);
};

const useShowParentOptions = () => {
  const { t } = useI18n();
  return computed<Array<OptionsType>>(() => [
    {
      label: t("pages.system.menu.options.showParent.show"),
      tip: t("pages.system.menu.options.showParent.showTip"),
      value: true
    },
    {
      label: t("pages.system.menu.options.showParent.hide"),
      tip: t("pages.system.menu.options.showParent.hideTip"),
      value: false
    }
  ]);
};

const useFrameLoadingOptions = () => {
  const { t } = useI18n();
  return computed<Array<OptionsType>>(() => [
    {
      label: t("pages.system.menu.options.frameLoading.on"),
      tip: t("pages.system.menu.options.frameLoading.onTip"),
      value: true
    },
    {
      label: t("pages.system.menu.options.frameLoading.off"),
      tip: t("pages.system.menu.options.frameLoading.offTip"),
      value: false
    }
  ]);
};

export {
  useMenuTypeOptions,
  useShowLinkOptions,
  useFixedTagOptions,
  useKeepAliveOptions,
  useHiddenTagOptions,
  useShowParentOptions,
  useFrameLoadingOptions
};
