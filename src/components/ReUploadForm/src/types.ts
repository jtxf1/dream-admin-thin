export interface IUploadFormInline {
  id?: string | number;
  name?: string;
}

export interface IReUploadFormProps {
  /** 表单初始数据 */
  formInline: IUploadFormInline;
  /** 上传接口地址，可传函数根据表单动态生成 */
  uploadUrl: string | ((form: IUploadFormInline) => string);
  /** 是否显示文件名字段，默认 false */
  showNameField?: boolean;
  /** 文件名字段标签 */
  nameLabel?: string;
  /** 文件名字段占位文案 */
  namePlaceholder?: string;
  /** 上传提示文案 */
  tip?: string;
}

export interface IReUploadFormEmits {
  success: [];
}
