import { computed, type ComputedRef } from "vue";
import { useI18n } from "vue-i18n";
import type { TableAction } from "@/components/ReTableActions/src/types";
import type { BatchAction } from "@/components/ReBatchActions/src/types";
import type { TableOperation } from "@/components/ReTableOperation/src/types";

/**
 * 通用「新增 + 编辑」表格工具栏操作。
 * 多个 CRUD 页面曾逐字重复该定义，统一在此维护（需在组件 setup 中调用）。
 */
export function useStandardTableActions(): ComputedRef<TableAction[]> {
  const { t } = useI18n();
  return computed<TableAction[]>(() => [
    {
      label: t("common.add"),
      type: "primary",
      icon: "ri:add-circle-line",
      action: "add"
    },
    {
      label: t("common.edit"),
      type: "success",
      icon: "ep:edit-pen",
      action: "edit",
      disabled: count => count !== 1
    }
  ]);
}

/**
 * 通用「编辑 + 删除（带确认）」行操作。
 * 多个 CRUD 页面曾逐字重复该定义，仅删除确认文案的 i18n key 不同。
 */
export function useStandardRowOperations(
  confirmKey: string
): ComputedRef<TableOperation[]> {
  const { t } = useI18n();
  return computed<TableOperation[]>(() => [
    {
      label: t("common.edit"),
      type: "primary",
      icon: "ep:edit-pen",
      action: "edit"
    },
    {
      label: t("common.delete"),
      type: "danger",
      icon: "ep:delete",
      action: "delete",
      confirm: true,
      confirmMessage: row => t(confirmKey, { name: row.name })
    }
  ]);
}

/** 通用「批量删除」操作（需在组件 setup 中调用） */
export function useStandardBatchActions(): ComputedRef<BatchAction[]> {
  const { t } = useI18n();
  return computed<BatchAction[]>(() => [
    {
      label: t("common.delete"),
      type: "danger",
      icon: "ep:delete",
      action: "delete",
      disabled: count => count <= 0
    }
  ]);
}
