import { onMounted, reactive, ref, type Ref } from "vue";
import { useI18n } from "vue-i18n";
import { ElMessageBox, type FormInstance } from "element-plus";
import type { PaginationProps } from "@pureadmin/table";
import { CRUD, pagination as defaultPagination } from "@/api/utils";
import {
  PageQuery,
  type ApiAbstract,
  type Page
} from "@/utils/http/ApiAbstract";
import { message } from "@/utils/message";
import { isDebounceCanceledError } from "@/utils/http/modules/debounce";
import { Logger } from "@/utils/http/modules/logger";

/** 删除确认配置 */
export interface IDeleteConfirmOptions {
  /** 确认文案，可传函数按选中数量生成 */
  content: string | ((count: number) => string);
  /** 弹窗标题 */
  title?: string;
  /** 确认按钮文案 */
  confirmButtonText?: string;
  /** 取消按钮文案 */
  cancelButtonText?: string;
}

export interface IUseCrudTableOptions<
  TQuery extends PageQuery,
  TRow extends { id?: number | string }
> {
  /** CRUD 资源地址，如 "serverDeploy" */
  url: string;
  /** 初始查询条件工厂，默认 new PageQuery() */
  createQuery?: () => TQuery;
  /** 自定义列表请求，默认 CRUD.get(url, { params: formQuery }) */
  fetcher?: (params: { params: TQuery }) => Promise<ApiAbstract<Page<TRow>>>;
  /** 自定义删除请求，默认 CRUD.delete(url, { data: ids }) */
  deleter?: (ids: Array<number | string>) => Promise<unknown>;
  /** 是否挂载后立即查询，默认 true */
  immediate?: boolean;
  /** 删除确认配置；不传时直接执行删除 */
  confirm?: IDeleteConfirmOptions;
  /** 单行删除确认配置；传 false 可关闭，默认回退到 confirm */
  deleteConfirm?: IDeleteConfirmOptions | false;
  /** 批量删除确认配置；传 false 可关闭，默认回退到 confirm */
  batchConfirm?: IDeleteConfirmOptions | false;
  /** 查询参数构造，适配页面自定义查询协议 */
  buildParams?: (formQuery: TQuery, pagination: PaginationProps) => TQuery;
  /** 选择变化回调 */
  onSelectionChange?: (rows: TRow[]) => void;
  /** 查询失败提示文案，默认使用 common.messages.fetchFailed */
  fetchFailedText?: string;
  /** 单条删除失败提示文案 */
  deleteFailedText?: string;
  /** 批量删除失败提示文案，默认回退到 deleteFailedText */
  batchDeleteFailedText?: string;
  /** 导出失败提示文案 */
  exportFailedText?: string;
  /** 删除成功提示文案，默认使用 common.success */
  deleteSuccessText?:
    string | ((context: { row?: TRow; count: number }) => string);
}

export interface IUseCrudTableReturn<
  TQuery extends PageQuery,
  TRow extends { id?: number | string }
> {
  formQuery: TQuery;
  dataList: TRow[];
  loading: Ref<boolean>;
  pagination: PaginationProps;
  multipleSelection: Ref<TRow[]>;
  onSearch: () => Promise<void>;
  resetForm: (formEl?: FormInstance) => Promise<void>;
  handleSizeChange: (val: number) => void;
  handleCurrentChange: (val: number) => void;
  handleSelectionChange: (rows: TRow[]) => void;
  handleDelete: (row: TRow) => Promise<void>;
  deleteAll: () => Promise<void>;
  exportClick: () => Promise<void>;
}

function isCancelError(error: unknown): boolean {
  return (
    (typeof error === "string" && (error === "cancel" || error === "close")) ||
    isDebounceCanceledError(error)
  );
}

/**
 * CRUD 列表页通用逻辑
 * 统一封装查询、分页、多选、删除、导出与重置逻辑
 */
export function useCrudTable<
  TQuery extends PageQuery,
  TRow extends { id?: number | string }
>(
  options: IUseCrudTableOptions<TQuery, TRow>
): IUseCrudTableReturn<TQuery, TRow> {
  const { t } = useI18n();
  const formQuery = reactive(
    options.createQuery ? options.createQuery() : new PageQuery()
  ) as TQuery;
  const dataList = reactive<TRow[]>([]) as TRow[];
  const loading = ref(true);
  const multipleSelection = ref<TRow[]>([]) as Ref<TRow[]>;
  const pagination = reactive<PaginationProps>({
    ...defaultPagination,
    pageSizes: defaultPagination.pageSizes
      ? [...defaultPagination.pageSizes]
      : [10, 20, 50]
  });

  const fetcher =
    options.fetcher ??
    ((params: { params: TQuery }) =>
      CRUD.get<TRow, TQuery>(options.url, params));
  const deleter =
    options.deleter ??
    ((ids: Array<number | string>) => CRUD.delete(options.url, { data: ids }));

  let searchSeq = 0;

  async function onSearch(): Promise<void> {
    // 仅最后一次查询的结果可以写入 dataList，
    // 防止并发查询（如搜索被重复触发）把多批数据叠加成重复列表
    const seq = ++searchSeq;
    loading.value = true;
    dataList.splice(0, dataList.length);
    try {
      const params = options.buildParams
        ? options.buildParams(formQuery, pagination)
        : formQuery;
      const res = await fetcher({ params });
      if (seq !== searchSeq) return;
      const page = res?.data as Page<TRow> | undefined;
      pagination.total = page?.totalElements ?? 0;
      if (Array.isArray(page?.content)) {
        dataList.push(...page.content);
      }
    } catch (error) {
      if (seq !== searchSeq || isCancelError(error)) return;
      message(options.fetchFailedText ?? t("common.messages.fetchFailed"), {
        type: "error"
      });
      Logger.error("操作失败", error);
    } finally {
      if (seq === searchSeq) loading.value = false;
    }
  }

  async function resetForm(formEl?: FormInstance): Promise<void> {
    formEl?.resetFields();
    await onSearch();
  }

  function handleSizeChange(val: number): void {
    pagination.pageSize = val;
    formQuery.size = val;
    void onSearch();
  }

  function handleCurrentChange(val: number): void {
    pagination.currentPage = val;
    formQuery.page = val - 1;
    void onSearch();
  }

  function handleSelectionChange(rows: TRow[]): void {
    multipleSelection.value = rows;
    options.onSelectionChange?.(rows);
  }

  function resolveConfirmOptions(
    scope: "delete" | "batch"
  ): IDeleteConfirmOptions | undefined {
    if (scope === "delete") {
      if (options.deleteConfirm === false) return undefined;
      return options.deleteConfirm ?? options.confirm;
    }
    if (options.batchConfirm === false) return undefined;
    return options.batchConfirm ?? options.confirm;
  }

  function resolveDeleteSuccessText(context: {
    row?: TRow;
    count: number;
  }): string {
    const text = options.deleteSuccessText;
    if (typeof text === "function") return text(context);
    return text ?? t("common.success");
  }

  async function confirmDelete(
    scope: "delete" | "batch",
    count: number
  ): Promise<void> {
    const confirmOptions = resolveConfirmOptions(scope);
    if (!confirmOptions) return;
    const { content, title, confirmButtonText, cancelButtonText } =
      confirmOptions;
    const confirmContent =
      typeof content === "function" ? content(count) : content;
    await ElMessageBox.confirm(confirmContent, title ?? t("common.systemTip"), {
      confirmButtonText: confirmButtonText ?? t("common.ok"),
      cancelButtonText: cancelButtonText ?? t("common.cancel"),
      type: "warning",
      dangerouslyUseHTMLString: true,
      draggable: true
    });
  }

  function getIds(rows: TRow[]): Array<number | string> {
    return rows
      .map(row => row.id)
      .filter((id): id is number | string => id !== undefined);
  }

  async function handleDelete(row: TRow): Promise<void> {
    try {
      await confirmDelete("delete", 1);
      await deleter(getIds([row]));
      message(resolveDeleteSuccessText({ row, count: 1 }), {
        type: "success"
      });
      await onSearch();
    } catch (error) {
      if (isCancelError(error)) return;
      message(options.deleteFailedText ?? t("common.messages.deleteFailed"), {
        type: "error"
      });
    }
  }

  async function deleteAll(): Promise<void> {
    if (!multipleSelection.value.length) return;
    const count = multipleSelection.value.length;
    try {
      await confirmDelete("batch", count);
      await deleter(getIds(multipleSelection.value));
      multipleSelection.value = [];
      message(resolveDeleteSuccessText({ count }), {
        type: "success"
      });
      await onSearch();
    } catch (error) {
      if (isCancelError(error)) return;
      message(
        options.batchDeleteFailedText ??
          options.deleteFailedText ??
          t("common.messages.deleteFailed"),
        {
          type: "error"
        }
      );
    }
  }

  async function exportClick(): Promise<void> {
    try {
      await CRUD.download(options.url);
      message(t("common.messages.exportSuccess"), {
        type: "success"
      });
    } catch (error) {
      if (isCancelError(error)) return;
      message(options.exportFailedText ?? t("common.messages.exportFailed"), {
        type: "error"
      });
      Logger.error("操作失败", error);
    }
  }

  if (options.immediate !== false) {
    onMounted(() => {
      void onSearch();
    });
  }

  return {
    formQuery,
    dataList,
    loading,
    pagination,
    multipleSelection,
    onSearch,
    resetForm,
    handleSizeChange,
    handleCurrentChange,
    handleSelectionChange,
    handleDelete,
    deleteAll,
    exportClick
  };
}
