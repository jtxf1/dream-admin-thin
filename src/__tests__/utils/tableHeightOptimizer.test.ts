import { nextTick } from "vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TableHeightOptimizer } from "@/utils/tableHeightOptimizer";

// 模拟表格实例
const createMockTableRef = () => {
  let updateCount = 0;

  return {
    value: {
      $el: {
        parentElement: {
          getBoundingClientRect: () => ({
            top: 100
          })
        },
        querySelector: (selector: string) => {
          if (selector === ".el-table__header-wrapper") {
            return { offsetHeight: 50 };
          }
          if (selector === ".el-pagination") {
            return { offsetHeight: 40 };
          }
          if (selector === ".el-table__body-wrapper") {
            return {
              style: {
                maxHeight: ""
              }
            };
          }
          return null;
        }
      },
      setAdaptive: () => {
        updateCount++;
      },
      updateCount: () => updateCount
    }
  };
};

describe("TableHeightOptimizer", () => {
  let tableRef: ReturnType<typeof createMockTableRef>;
  let optimizer: TableHeightOptimizer;

  beforeEach(() => {
    // jsdom 不保证 requestAnimationFrame 立即执行，替换为同步回调便于断言
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      callback(0);
      return 0;
    });
    Object.defineProperty(window, "innerHeight", {
      writable: true,
      value: 800
    });
    tableRef = createMockTableRef();
    optimizer = new TableHeightOptimizer(tableRef, { offsetBottom: 45 });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const flush = async () => {
    await nextTick();
    await nextTick();
  };

  it("首次计算触发表格自适应更新", async () => {
    optimizer.calculateHeight();
    await flush();

    expect(tableRef.value.updateCount()).toBe(1);
  });

  it("高度变化小于阈值时不重复更新", async () => {
    optimizer.calculateHeight();
    await flush();
    const initialUpdateCount = tableRef.value.updateCount();

    Object.defineProperty(window, "innerHeight", {
      writable: true,
      value: 805
    });
    optimizer.calculateHeight();
    await flush();

    expect(tableRef.value.updateCount()).toBe(initialUpdateCount);
  });

  it("高度变化超过阈值时再次更新", async () => {
    optimizer.calculateHeight();
    await flush();
    const initialUpdateCount = tableRef.value.updateCount();

    Object.defineProperty(window, "innerHeight", {
      writable: true,
      value: 900
    });
    optimizer.calculateHeight();
    await flush();

    expect(tableRef.value.updateCount()).toBeGreaterThan(initialUpdateCount);
  });
});
