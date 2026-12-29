import { describe, expect, it, vi } from "vitest";
import { useTableActionHandlers } from "@/hooks/useTableActionHandlers";

describe("useTableActionHandlers", () => {
  it("按 action 分发并透传参数", () => {
    const edit = vi.fn();
    const add = vi.fn();
    const { handleAction } = useTableActionHandlers<any>({
      add,
      edit
    });

    handleAction("add");
    handleAction("edit", { id: 1 });

    expect(add).toHaveBeenCalledWith(undefined);
    expect(edit).toHaveBeenCalledWith({ id: 1 });
  });

  it("未知 action 不抛错", () => {
    const { handleAction } = useTableActionHandlers({});
    expect(() => handleAction("unknown")).not.toThrow();
  });
});
