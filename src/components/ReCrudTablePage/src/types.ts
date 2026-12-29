import type { PaginationProps } from "@pureadmin/table";
import type { SearchFormField } from "@/components/ReSearchForm/src/types";
import type { TableAction } from "@/components/ReTableActions/src/types";
import type { BatchAction } from "@/components/ReBatchActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";

export interface IReCrudTablePageProps {
  /** 表格标题 */
  title: string;
  /** 搜索字段配置 */
  searchFields?: SearchFormField[];
  /** 搜索表单数据 */
  searchModel: Record<string, any>;
  /** 加载状态 */
  loading: boolean;
  /** 表格列配置 */
  columns: TableColumnList;
  /** 表格数据 */
  data: any[];
  /** 分页配置 */
  pagination: PaginationProps;
  /** 透传给 pure-table 的额外属性 */
  tableProps?: Record<string, any>;
  /** 是否显示搜索区，默认 true */
  showSearch?: boolean;
  /** 是否显示分页，默认 true */
  showPagination?: boolean;
  /** 是否显示导出按钮，默认 true */
  showExport?: boolean;
  /** 是否显示表格操作按钮，默认 true */
  showTableActions?: boolean;
  /** 是否显示批量操作按钮，默认 true */
  showBatchActions?: boolean;
  /** 表格工具栏是否默认展开，默认 true */
  isExpandAll?: boolean;
  /** 是否启用树形表格展开/折叠按钮，默认 false */
  showExpand?: boolean;
  /** 表格操作按钮配置 */
  tableActions?: TableAction[];
  /** 批量操作按钮配置 */
  batchActions?: BatchAction[];
  /** 行操作配置 */
  rowOperations?: TableOperation[];
  /** 已选数量 */
  selectedCount?: number;
}

export interface IReCrudTablePageEmits {
  search: [];
  reset: [];
  refresh: [];
  "table-action": [action: string];
  "batch-action": [action: string];
  "row-operation": [action: string, row: any];
  "selection-change": [rows: any[]];
  "page-size-change": [value: number];
  "page-current-change": [value: number];
  "current-change": [row: any];
  fullscreen: [isFullscreen: boolean];
  export: [format?: string];
}
