import { h, ref, type Component } from "vue";
import { useI18n } from "vue-i18n";
import type { FormInstance } from "element-plus";
import { addDialog, closeDialog } from "@/components/ReDialog";
import { message } from "@/utils/message";
import { Logger } from "@/utils/http/modules/logger";

export interface IFormComponentRef {
  getRef?: () => FormInstance | undefined;
}

export interface IDialogExtraButton<TFormInline extends object> {
  /** 按钮文案 */
  label: string;
  /** 按钮类型 */
  type?: "primary" | "success" | "warning" | "danger" | "info";
  /** 是否文字按钮，默认 true */
  text?: boolean;
  /** 是否背景按钮，默认 true */
  bg?: boolean;
  /** 按钮尺寸 */
  size?: "large" | "default" | "small";
  /** 点击回调 */
  onClick: (context: {
    formInline: TFormInline;
    formRef?: FormInstance;
  }) => void | Promise<void>;
}

export interface IUseCrudDialogOptions<TFormInline extends object> {
  /** 弹窗标题 */
  title: string;
  /** 表单初始值 */
  formInline: TFormInline;
  /** 表单组件 */
  component: Component;
  /** 提交逻辑，返回 false 时阻止弹窗关闭 */
  onSubmit: (
    formInline: TFormInline,
    formRef?: FormInstance
  ) => Promise<boolean | void> | boolean | void;
  /** 弹窗宽度，默认 40% */
  width?: string;
  /** 点击确定前的二次确认标题 */
  confirmTitle?: string;
  /** 提交成功提示文案，不传则不提示 */
  successText?: string;
  /** 提交失败提示文案，默认 common.messages.editFailed */
  failedText?: string;
  /** 是否隐藏底部按钮，默认 false */
  hideFooter?: boolean;
  /** 传给表单组件的额外 props */
  formProps?: Record<string, unknown>;
  /** 额外底部按钮（如测试连接），配置后将自定义渲染取消/确认/额外按钮 */
  extraButtons?: IDialogExtraButton<TFormInline>[];
}

/**
 * 新增/编辑弹窗通用逻辑
 * 统一 addDialog 配置、表单 ref 传递、提交结果处理与关闭行为
 */
export function useCrudDialog<TFormInline extends object>() {
  const { t } = useI18n();
  const formRef = ref<IFormComponentRef>();

  function openDialog(options: IUseCrudDialogOptions<TFormInline>): void {
    const handleResult = (
      result: Promise<boolean | void> | boolean | void,
      done: () => void
    ) => {
      const finish = (ok: boolean | void) => {
        if (ok === false) return;
        if (options.successText) {
          message(options.successText, { type: "success" });
        }
        done();
      };
      const fail = (error: unknown) => {
        message(options.failedText ?? t("common.messages.editFailed"), {
          type: "error"
        });
        Logger.error("操作失败", error);
      };
      if (result instanceof Promise) {
        result.then(finish).catch(fail);
      } else {
        finish(result);
      }
    };

    addDialog({
      title: options.title,
      props: {
        formInline: options.formInline
      },
      width: options.width ?? "40%",
      draggable: true,
      fullscreenIcon: true,
      closeOnClickModal: false,
      hideFooter: options.hideFooter,
      popconfirm: options.confirmTitle
        ? { title: options.confirmTitle }
        : undefined,
      contentRenderer: () =>
        h(options.component, {
          ref: formRef,
          formInline: options.formInline,
          ...options.formProps
        }),
      footerButtons: options.extraButtons?.length
        ? [
            {
              label: t("common.cancel"),
              text: true,
              bg: true,
              btnClick: ({ dialog }) => {
                if (!dialog.options) return;
                closeDialog(dialog.options, dialog.index ?? 0, {
                  command: "cancel"
                });
              }
            },
            {
              label: t("common.confirm"),
              type: "primary",
              text: true,
              bg: true,
              popconfirm: options.confirmTitle
                ? { title: options.confirmTitle }
                : undefined,
              btnClick: ({ dialog }) => {
                const dialogOptions = dialog.options;
                if (!dialogOptions) return;
                const currentFormInline = dialogOptions.props
                  ?.formInline as TFormInline;
                const formInstance = formRef.value?.getRef?.();
                handleResult(
                  options.onSubmit(currentFormInline, formInstance),
                  () => closeDialog(dialogOptions, dialog.index ?? 0)
                );
              }
            },
            ...options.extraButtons.map(button => ({
              label: button.label,
              type: button.type,
              text: button.text ?? true,
              bg: button.bg ?? true,
              size: button.size,
              btnClick: ({ dialog }) => {
                const currentFormInline = dialog.options?.props
                  ?.formInline as TFormInline;
                const formInstance = formRef.value?.getRef?.();
                Promise.resolve(
                  button.onClick({
                    formInline: currentFormInline,
                    formRef: formInstance
                  })
                ).catch(error => {
                  message(
                    options.failedText ?? t("common.messages.editFailed"),
                    { type: "error" }
                  );
                  Logger.error("操作失败", error);
                });
              }
            }))
          ]
        : undefined,
      beforeSure: (done, { options: dialogOptions }) => {
        const currentFormInline = dialogOptions.props
          ?.formInline as TFormInline;
        const formInstance = formRef.value?.getRef?.();
        handleResult(
          options.onSubmit(currentFormInline, formInstance),
          done as () => void
        );
      }
    });
  }

  return { openDialog, formRef };
}
