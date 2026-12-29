import { describe, expect, it, vi } from "vitest";
import {
  DebounceCanceledError,
  debounce,
  isDebounceCanceledError
} from "@/utils/http/modules/debounce";

describe("debounce 取消语义", () => {
  it("等待期内重复调用只执行一次，且前一个 Promise 以取消错误结束", async () => {
    vi.useFakeTimers();
    const fn = vi.fn(async () => "ok");
    const debounced = debounce(fn, 100);

    const first = debounced();
    const firstRejection = expect(first).rejects.toBeInstanceOf(
      DebounceCanceledError
    );
    const second = debounced();

    await firstRejection;

    await vi.runAllTimersAsync();
    await expect(second).resolves.toBe("ok");
    expect(fn).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it("cancel() 结束待决 Promise，不再悬挂", async () => {
    vi.useFakeTimers();
    const fn = vi.fn(async () => "ok");
    const debounced = debounce(fn, 100);

    const pending = debounced();
    debounced.cancel();

    await expect(pending).rejects.toBeInstanceOf(DebounceCanceledError);
    await vi.runAllTimersAsync();
    expect(fn).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it("cancel() 后可再次调用并正常返回结果", async () => {
    vi.useFakeTimers();
    const fn = vi.fn(async () => "ok");
    const debounced = debounce(fn, 100);

    const canceled = debounced();
    void canceled.catch(() => {});
    debounced.cancel();

    const next = debounced();
    await vi.runAllTimersAsync();
    await expect(next).resolves.toBe("ok");
    vi.useRealTimers();
  });

  it("真实请求失败时原样透传错误，不被包装成取消错误", async () => {
    vi.useFakeTimers();
    const failure = new Error("network down");
    const debounced = debounce(async () => {
      throw failure;
    }, 100);

    const pending = debounced();
    const rejection = expect(pending).rejects.toBe(failure);
    await vi.runAllTimersAsync();
    await rejection;
    expect(isDebounceCanceledError(failure)).toBe(false);
    vi.useRealTimers();
  });

  it("回调开始执行后 cancel 不影响已发出的请求", async () => {
    vi.useFakeTimers();
    const fn = vi.fn(async () => "ok");
    const debounced = debounce(fn, 100);

    const pending = debounced();
    await vi.advanceTimersByTimeAsync(100);
    debounced.cancel();

    await expect(pending).resolves.toBe("ok");
    vi.useRealTimers();
  });
});
