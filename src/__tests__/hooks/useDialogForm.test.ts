import { nextTick, reactive } from "vue";
import { describe, expect, it, vi } from "vitest";
import { useDialogForm } from "@/hooks/useDialogForm";

describe("useDialogForm", () => {
  it("初始化本地表单与 getRef", () => {
    const props = { formInline: { name: "app" } };
    const { newFormInline, getRef, ruleFormRef } = useDialogForm(props);

    expect(newFormInline.value).toEqual(props.formInline);

    const formInstance = { validate: vi.fn() };
    ruleFormRef.value = formInstance as any;
    expect(getRef()).toEqual(formInstance);
  });

  it("开启 syncProps 时深度同步 props 变化", async () => {
    const props = reactive({ formInline: { name: "app" } });
    const { newFormInline } = useDialogForm(props, { syncProps: true });

    props.formInline.name = "next";
    await nextTick();

    expect(newFormInline.value.name).toBe("next");
    expect(newFormInline.value).not.toBe(props.formInline);
  });
});
