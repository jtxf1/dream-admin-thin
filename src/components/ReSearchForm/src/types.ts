export interface SearchFormField {
  label: string;
  prop: string;
  type: "input" | "select" | "date" | "daterange" | "datetimerange" | "custom";
  placeholder?: string;
  options?: Array<{ label: string; value: any }>;
  clearable?: boolean;
  width?: string;
}

export interface SearchFormProps {
  fields: SearchFormField[];
  model: Record<string, any>;
  loading?: boolean;
  inline?: boolean;
  /** 是否显示重置按钮，默认 true */
  showReset?: boolean;
}

export interface SearchFormEmits {
  search: [];
  reset: [];
}
