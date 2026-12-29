import type * as User from "@/api/system/user";

export interface TableInstance {
  setAdaptive?: () => void;
  getTableRef?: () => any;
}

export interface TableRef {
  value?: TableInstance & {
    tableRef?: TableInstance;
  };
}

export interface SwitchLoadMap {
  [key: number]: {
    loading: boolean;
  };
}

export interface HigherDeptOption {
  id: number;
  label: string;
  children?: HigherDeptOption[];
  disabled?: boolean;
  status?: number;
}

export interface UserRow extends User.User {
  roleOptionsId?: number[];
  jobOptionsId?: number[];
  remark?: string;
}

export interface PwdFormData {
  newPwd: string;
}

export interface CropperResult {
  blob: Blob;
}

export interface UploadResult {
  data?: {
    links?: {
      url: string;
    };
    key: string;
  };
}
