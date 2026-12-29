import { ref, watch, type Ref } from "vue";
import type { FormInstance } from "element-plus";

export interface IUseDialogFormOptions {
  /** 是否深度监听 props.formInline 并同步到本地表单，默认 false */
  syncProps?: boolean;
}

/**
 * 弹窗表单通用逻辑
 * 统一表单 ref、本地表单数据与 getRef 方法
 */
export function useDialogForm<T extends object>(
  props: { formInline: T },
  options: IUseDialogFormOptions = {}
) {
  const ruleFormRef = ref<FormInstance>();
  const newFormInline = ref(props.formInline) as Ref<T>;

  if (options.syncProps) {
    watch(
      () => props.formInline,
      newValue => {
        newFormInline.value = { ...newValue };
      },
      { deep: true }
    );
  }

  function getRef() {
    return ruleFormRef.value;
  }

  return { ruleFormRef, newFormInline, getRef };
}
