import { describe, expect, it } from "vitest";
import type { PaginationProps } from "@pureadmin/table";
import {
  createIndexMethod,
  createOperationColumn,
  createSelectionColumn
} from "@/utils/tableColumns";

describe("表格列工具", () => {
  it("按当前页计算序号偏移", () => {
    const pagination: PaginationProps = {
      total: 0,
      currentPage: 3,
      pageSize: 10
    };
    const indexMethod = createIndexMethod(pagination);

    expect(indexMethod(0)).toBe(21);
    expect(indexMethod(4)).toBe(25);
  });

  it("不传分页时仅返回 index + 1", () => {
    const indexMethod = createIndexMethod();

    expect(indexMethod(0)).toBe(1);
    expect(indexMethod(9)).toBe(10);
  });

  it("生成多选列与操作列", () => {
    expect(createSelectionColumn()).toEqual({ type: "selection" });
    expect(createOperationColumn()).toEqual({
      label: "",
      fixed: "right",
      width: 160,
      slot: "operation"
    });
    expect(createOperationColumn({ width: 120, fixed: "left" })).toEqual({
      label: "",
      fixed: "left",
      width: 120,
      slot: "operation"
    });
  });
});
