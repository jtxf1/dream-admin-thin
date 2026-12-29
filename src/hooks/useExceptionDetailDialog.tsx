import { addDialog } from "@/components/ReDialog";
import { Code } from "@/components/ReCodeEditor";

interface IExceptionDetailResponse {
  data?: {
    exception?: string;
  };
}

export interface IUseExceptionDetailDialogOptions<TRow> {
  /** 获取异常详情 */
  fetchDetail: (row: TRow) => Promise<IExceptionDetailResponse>;
  /** 弹窗标题 */
  title?: (row: TRow) => string | undefined;
}

/**
 * 异常详情弹窗逻辑
 */
export function useExceptionDetailDialog<TRow>(
  options: IUseExceptionDetailDialogOptions<TRow>
) {
  async function open(row: TRow): Promise<void> {
    const res = await options.fetchDetail(row);
    addDialog({
      title: options.title?.(row),
      hideFooter: true,
      fullscreen: true,
      contentRenderer: () => (
        <p>
          <Code code={res?.data?.exception} type="type" />
        </p>
      )
    });
  }

  return { open };
}
