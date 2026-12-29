import type { Component } from "vue";
import { useI18n } from "vue-i18n";
import { CRUD } from "@/api/utils";
import { message } from "@/utils/message";
import { useCrudDialog, type IDialogExtraButton } from "@/hooks/useCrudDialog";

export type CrudFormMode = "add" | "edit" | "copy";

export interface IUseCrudFormDialogOptions<
  TFormInline extends object,
  TRow = unknown
> {
  /** CRUD 资源地址 */
  url: string;
  /** 表单组件 */
  component: Component;
  /** 国际化前缀，如 pages.maint.app */
  i18nPrefix: string;
  /** 根据模式与行数据生成表单初始值 */
  createFormInline: (mode: CrudFormMode, row?: TRow) => TFormInline;
  /** 转换提交给接口的数据，不传时直接提交表单数据 */
  transformPayload?: (mode: CrudFormMode, data: TFormInline) => unknown;
  /** 自定义成功提示文案 */
  successText?: (mode: CrudFormMode, data: TFormInline) => string;
  /** 自定义失败提示文案 */
  failedText?: (mode: CrudFormMode) => string;
  /** 自定义弹窗标题 */
  title?: (mode: CrudFormMode) => string;
  /** 自定义二次确认标题 */
  confirmTitle?: (mode: CrudFormMode) => string;
  /** 额外底部按钮（如测试连接） */
  extraButtons?: IDialogExtraButton<TFormInline>[];
  /** 弹窗宽度，默认 40% */
  width?: string;
  /** 提交成功后的回调，默认刷新列表 */
  onSuccess?: () => void;
  /** 复制模式是否跳过提交，默认 false */
  copyWithoutSubmit?: boolean;
}

/**
 * CRUD 新增/编辑弹窗逻辑
 * 统一标题、表单校验、提交、提示与列表刷新
 */
export function useCrudFormDialog<TFormInline extends object, TRow = unknown>(
  options: IUseCrudFormDialogOptions<TFormInline, TRow>,
  onSearch: () => void
) {
  const { t } = useI18n();
  const { openDialog: openCrudDialog } = useCrudDialog<TFormInline>();

  function openDialog(mode: CrudFormMode = "add", row?: TRow): void {
    const formInline = options.createFormInline(mode, row);
    const title =
      options.title?.(mode) ?? t(`${options.i18nPrefix}.dialogs.${mode}Title`);
    const confirmTitle =
      options.confirmTitle?.(mode) ??
      t(`${options.i18nPrefix}.dialogs.${mode}Confirm`);
    const failedText =
      options.failedText?.(mode) ??
      t(
        mode === "add"
          ? "common.messages.addFailed"
          : "common.messages.editFailed"
      );

    openCrudDialog({
      title,
      formInline,
      component: options.component,
      width: options.width ?? "40%",
      confirmTitle,
      failedText,
      extraButtons: options.extraButtons,
      onSubmit: async (curData, formInstance) => {
        const valid = await formInstance?.validate().catch(() => false);
        if (!valid) return false;
        if (mode === "copy" && options.copyWithoutSubmit) return false;

        const payload = options.transformPayload
          ? options.transformPayload(mode, curData)
          : curData;
        if (mode === "add") {
          await CRUD.post(options.url, { data: payload });
        } else if (mode === "edit") {
          await CRUD.put(options.url, { data: payload });
        }

        const successText =
          options.successText?.(mode, curData) ??
          t(
            `${options.i18nPrefix}.messages.${
              mode === "add" ? "addSuccess" : "editSuccess"
            }`,
            { name: (curData as { name?: string }).name }
          );
        message(successText, { type: "success" });
        (options.onSuccess ?? onSearch)();
      }
    });
  }

  return { openDialog };
}
