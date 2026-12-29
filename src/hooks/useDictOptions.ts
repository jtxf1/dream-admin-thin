import { computed, ref } from "vue";
import { getDictDetail, type IDictDetail } from "@/api/system/dict";

/** 字典项映射后的标准选项 */
export interface IDictOption {
  label: string;
  value: string | number | boolean;
}

/** 兼容新旧字典明细字段（部分接口仍返回 dictLabel / dictValue） */
export type DictOptionDetail = Partial<Pick<IDictDetail, "label" | "value">> & {
  dictLabel?: string;
  dictValue?: string | number | boolean;
};

export interface IUseDictOptionsOptions {
  /** 加载失败回调，由调用方决定提示方式（保持各页面 i18n key 不变） */
  onError?: (error: unknown) => void;
}

/**
 * 统一字典明细加载与 {label, value} 映射。
 * 仅收敛加载逻辑，不合并不同页面的数据源；返回原始明细以保持现有行为。
 */
export function useDictOptions(options: IUseDictOptionsOptions = {}) {
  const details = ref<DictOptionDetail[]>([]);
  const loading = ref(false);

  const dictOptions = computed<IDictOption[]>(() =>
    details.value.map(item => ({
      label: item?.label ?? item?.dictLabel ?? "",
      value: item?.value ?? item?.dictValue ?? ""
    }))
  );

  async function load(name: string): Promise<DictOptionDetail[]> {
    loading.value = true;
    try {
      const res = await getDictDetail(name);
      details.value = res?.data?.content ?? [];
    } catch (error) {
      details.value = [];
      options.onError?.(error);
    } finally {
      loading.value = false;
    }
    return details.value;
  }

  return { details, dictOptions, loading, load };
}
