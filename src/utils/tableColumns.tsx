import type { PaginationProps, TableColumns } from "@pureadmin/table";

/**
 * 生成表格序号方法，传入分页配置时按当前页计算偏移
 * @param pagination 表格分页配置，不传时仅返回 index + 1
 */
export function createIndexMethod(
  pagination?: PaginationProps
): (index: number) => number {
  if (!pagination) {
    return (index: number) => index + 1;
  }
  return (index: number) =>
    index + 1 + (pagination.currentPage - 1) * pagination.pageSize;
}

/**
 * 生成多选列
 */
export function createSelectionColumn(
  options?: Partial<TableColumns>
): TableColumns {
  return {
    type: "selection",
    ...options
  };
}

/**
 * 生成操作列
 */
export function createOperationColumn(options?: {
  width?: number;
  fixed?: "left" | "right";
  [key: string]: unknown;
}): TableColumns {
  return {
    label: "",
    fixed: options?.fixed ?? "right",
    width: options?.width ?? 160,
    slot: "operation",
    ...options
  };
}
