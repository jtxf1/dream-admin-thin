import { useI18n } from "vue-i18n";
import { downloadBlob } from "@/utils/download";
import { message } from "@/utils/message";
import { Logger } from "@/utils/http/modules/logger";

export interface IUseBlobExportOptions {
  /** 下载文件名，可传函数根据导出参数生成 */
  fileName?: string | ((fileName?: string) => string | undefined);
  /** 成功提示文案 */
  successText?: string;
  /** 失败提示文案 */
  failedText?: string | ((error: unknown) => string);
}

/**
 * Blob 导出逻辑
 * 统一调用下载接口、保存文件与成功/失败提示
 */
export function useBlobExport(
  downloadFn: (fileName?: string) => Promise<Blob>,
  options: IUseBlobExportOptions = {}
) {
  const { t } = useI18n();

  async function exportClick(fileName?: string): Promise<void> {
    try {
      const blob = await downloadFn(fileName);
      const resolvedFileName =
        typeof options.fileName === "function"
          ? options.fileName(fileName)
          : (options.fileName ?? fileName);
      downloadBlob(blob, resolvedFileName);
      message(options.successText ?? t("common.messages.exportSuccess"), {
        type: "success"
      });
    } catch (error) {
      const failedText =
        typeof options.failedText === "function"
          ? options.failedText(error)
          : (options.failedText ?? t("common.messages.exportFailed"));
      message(failedText, { type: "error" });
      Logger.error("导出失败", error);
    }
  }

  return { exportClick };
}
