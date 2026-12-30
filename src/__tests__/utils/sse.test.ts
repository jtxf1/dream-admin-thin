import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { useSSEStore } from "@/store/modules/sse";
import { useEventSource } from "@/utils/sse";

/**
 * 后端 /auth/sse/objects 实际下发的帧格式（抓包确认）：
 * `JSON.stringify("data: ")` + JSON 文本 + `JSON.stringify("\n\n")`，
 * 即 `"data: "{"cpu":...}"\n\n"`，帧内为字面量反斜杠 n，不含真实换行。
 */
const frame = (payload: unknown) =>
  JSON.stringify("data: ") + JSON.stringify(payload) + JSON.stringify("\n\n");

function stubFetch(chunks: string[]) {
  const encoder = new TextEncoder();
  let index = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok: true,
      headers: {
        get: (key: string) =>
          key === "Content-Type" ? "text/event-stream" : null
      },
      body: {
        getReader: () => ({
          read: async () =>
            index < chunks.length
              ? { done: false, value: encoder.encode(chunks[index++]) }
              : { done: true, value: undefined },
          cancel: async () => {}
        })
      }
    }))
  );
}

describe("useEventSource fetch 流解析", () => {
  beforeEach(() => setActivePinia(createPinia()));

  afterEach(() => vi.unstubAllGlobals());

  it("把后端 data: 前缀帧解析为对象写入 store", async () => {
    stubFetch([
      frame({ cpu: { used: "12" } }),
      frame({ memory: { used: "3.5 GiB" } })
    ]);

    const { connect } = useEventSource();
    await connect("/auth/sse/objects", {});

    const parsed = useSSEStore().sseData?.parsedData;
    expect(parsed).toEqual([
      { cpu: { used: "12" } },
      { memory: { used: "3.5 GiB" } }
    ]);
  });
});
