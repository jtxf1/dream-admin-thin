export interface IReDatePickerProps {
  /** 绑定值 */
  modelValue?: string | string[] | Date | Date[];
  /** 兼容旧版 createTime 绑定 */
  createTime?: string;
  /** 选择器类型，默认 datetimerange */
  type?: "date" | "daterange" | "datetimerange";
  /** 绑定值格式，默认 YYYY-MM-DD h:m:s */
  valueFormat?: string;
  /** 快捷选项，不传时使用内置最近一周/一月/三月 */
  shortcuts?: any[];
  /** 开始占位文案 */
  startPlaceholder?: string;
  /** 结束占位文案 */
  endPlaceholder?: string;
  /** 范围分隔符，默认 "-" */
  rangeSeparator?: string;
  /** 宽度 */
  width?: string;
}

export interface IReDatePickerEmits {
  "update:modelValue": [value: any];
  "update:createTime": [value: any];
}
