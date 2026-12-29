import { beforeEach, describe, expect, it, vi } from "vitest";
import { PageQuery } from "@/utils/http/ApiAbstract";

const { crudMock, messageMock, confirmMock, tMock } = vi.hoisted(() => ({
  crudMock: {
    get: vi.fn(),
    delete: vi.fn(),
    download: vi.fn()
  },
  messageMock: vi.fn(),
  confirmMock: vi.fn(),
  tMock: (key: string) => key
}));

vi.mock("vue-i18n", () => ({
  useI18n: () => ({ t: tMock })
}));

vi.mock("@/utils/message", () => ({
  message: messageMock
}));

vi.mock("element-plus", () => ({
  ElMessageBox: { confirm: confirmMock }
}));

vi.mock("@/api/utils", () => ({
  CRUD: crudMock,
  pagination: {
    total: 0,
    pageSize: 10,
    pageSizes: [10, 20, 50],
    currentPage: 1,
    background: true
  }
}));

import { useCrudTable } from "@/hooks/useCrudTable";

interface Row {
  id?: number;
  name?: string;
}

class Query extends PageQuery {
  blurry?: string;
}

function setup(
  overrides: Partial<Parameters<typeof useCrudTable<Query, Row>>[0]> = {}
) {
  return useCrudTable<Query, Row>({
    url: "serverDeploy",
    createQuery: () => new Query(),
    immediate: false,
    ...overrides
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  crudMock.get.mockResolvedValue({
    data: {
      content: [{ id: 1, name: "server-1" }],
      totalElements: 1
    }
  });
  crudMock.delete.mockResolvedValue({ status: 200 });
  crudMock.download.mockResolvedValue(undefined);
  confirmMock.mockResolvedValue(undefined);
});

describe("useCrudTable", () => {
  it("onSearch 加载数据并同步分页总数", async () => {
    const table = setup();

    await table.onSearch();

    expect(crudMock.get).toHaveBeenCalledWith("serverDeploy", {
      params: table.formQuery
    });
    expect(table.dataList).toEqual([{ id: 1, name: "server-1" }]);
    expect(table.pagination.total).toBe(1);
    expect(table.loading.value).toBe(false);
  });

  it("并发 onSearch 只保留最后一次结果，避免列表数据叠加", async () => {
    let resolveFirst: (value: unknown) => void;
    let resolveSecond: (value: unknown) => void;
    const first = new Promise(resolve => (resolveFirst = resolve));
    const second = new Promise(resolve => (resolveSecond = resolve));
    crudMock.get.mockReturnValueOnce(first).mockReturnValueOnce(second);
    const table = setup();

    const p1 = table.onSearch();
    const p2 = table.onSearch();
    expect(crudMock.get).toHaveBeenCalledTimes(2);

    // 后发请求先返回
    resolveSecond({
      data: { content: [{ id: 2, name: "second" }], totalElements: 1 }
    });
    await p2;
    expect(table.dataList).toEqual([{ id: 2, name: "second" }]);

    // 过期请求后返回，不得再 push 覆盖
    resolveFirst({
      data: { content: [{ id: 1, name: "first" }], totalElements: 1 }
    });
    await p1;
    expect(table.dataList).toEqual([{ id: 2, name: "second" }]);
    expect(table.pagination.total).toBe(1);
    expect(table.loading.value).toBe(false);
  });

  it("分页事件同步查询条件并重新请求", async () => {
    const table = setup();
    crudMock.get.mockClear();

    table.handleSizeChange(20);
    table.handleCurrentChange(3);

    expect(table.pagination.pageSize).toBe(20);
    expect(table.formQuery.size).toBe(20);
    expect(table.pagination.currentPage).toBe(3);
    expect(table.formQuery.page).toBe(2);
    expect(crudMock.get).toHaveBeenCalledTimes(2);
  });

  it("deleteAll 使用确认配置并批量删除选中数据", async () => {
    const table = setup({
      confirm: {
        content: count => `确认删除 ${count} 条数据`
      }
    });
    table.handleSelectionChange([{ id: 1 }, { id: 2 }]);
    crudMock.get.mockClear();

    await table.deleteAll();

    expect(confirmMock).toHaveBeenCalledWith(
      "确认删除 2 条数据",
      "common.systemTip",
      expect.objectContaining({ type: "warning" })
    );
    expect(crudMock.delete).toHaveBeenCalledWith("serverDeploy", {
      data: [1, 2]
    });
    expect(table.multipleSelection.value).toEqual([]);
    expect(messageMock).toHaveBeenCalledWith("common.success", {
      type: "success"
    });
    expect(crudMock.get).toHaveBeenCalledTimes(1);
  });

  it("取消删除确认时不执行删除请求", async () => {
    const table = setup({
      confirm: { content: "确认删除" }
    });
    confirmMock.mockRejectedValueOnce("cancel");

    await table.handleDelete({ id: 1, name: "server-1" });

    expect(crudMock.delete).not.toHaveBeenCalled();
    expect(messageMock).not.toHaveBeenCalled();
  });

  it("handleDelete 使用自定义删除器", async () => {
    const deleter = vi.fn().mockResolvedValue(undefined);
    const table = setup({ deleter });

    await table.handleDelete({ id: 9, name: "server-9" });

    expect(deleter).toHaveBeenCalledWith([9]);
    expect(table.dataList.length).toBe(1);
  });

  it("支持自定义查询参数与选择变化回调", async () => {
    const onSelectionChange = vi.fn();
    const buildParams = vi.fn((query: Query) => ({
      ...query,
      blurry: "custom"
    }));
    const table = setup({ buildParams, onSelectionChange });

    await table.onSearch();
    expect(crudMock.get).toHaveBeenCalledWith("serverDeploy", {
      params: expect.objectContaining({ blurry: "custom" })
    });

    table.handleSelectionChange([{ id: 1 }]);
    expect(onSelectionChange).toHaveBeenCalledWith([{ id: 1 }]);
  });

  it("支持自定义导出失败文案", async () => {
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    crudMock.download.mockRejectedValueOnce(new Error("failed"));
    const table = setup({ exportFailedText: "导出失败" });

    await table.exportClick();

    expect(messageMock).toHaveBeenCalledWith("导出失败", { type: "error" });
    consoleErrorSpy.mockRestore();
  });

  it("exportClick 成功与失败均给出提示", async () => {
    const table = setup();
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    await table.exportClick();
    expect(crudMock.download).toHaveBeenCalledWith("serverDeploy");
    expect(messageMock).toHaveBeenCalledWith("common.messages.exportSuccess", {
      type: "success"
    });

    crudMock.download.mockRejectedValueOnce(new Error("download failed"));
    await table.exportClick();
    expect(messageMock).toHaveBeenCalledWith("common.messages.exportFailed", {
      type: "error"
    });

    consoleErrorSpy.mockRestore();
  });
});
