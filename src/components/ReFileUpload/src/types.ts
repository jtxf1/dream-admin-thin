import type { UploadFile, UploadProps, UploadUserFile } from "element-plus";

export interface IFileUploadProps {
  /** 文件列表（v-model:file-list） */
  fileList?: UploadUserFile[];
  /** 最大上传数量，默认 1 */
  limit?: number;
  /** 是否支持多选，默认 false */
  multiple?: boolean;
  /** 接受的文件类型，如 ".sql,.zip" */
  accept?: string;
  /** 拖拽区域宽度，默认 "200px" */
  width?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 提示文案 */
  tip?: string;
  /** 提示类型，默认 info */
  tipType?: "success" | "warning" | "info" | "error";
  /** 是否显示提示，默认 true */
  showTip?: boolean;
  /** 是否启用拖拽上传，默认 true */
  drag?: boolean;
  /** 上传地址（自动上传时使用），默认 "#" */
  action?: string;
  /** 是否自动上传，默认 false */
  autoUpload?: boolean;
  /** 拖拽区图标宽度，默认 26 */
  iconWidth?: number;
  /** 拖拽区图标高度，默认 26 */
  iconHeight?: number;
  /** 拖拽区默认文案，不传时使用国际化文案 */
  dropText?: string;
  /** 上传前校验钩子 */
  beforeUpload?: UploadProps["beforeUpload"];
}

export interface IFileUploadEmits {
  "update:fileList": [value: UploadUserFile[]];
  change: [file: UploadFile, files: UploadFile[]];
  remove: [file: UploadFile, files: UploadFile[]];
  exceed: [files: File[], uploadFiles: UploadUserFile[]];
}
