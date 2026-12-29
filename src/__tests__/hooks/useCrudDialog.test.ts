import { beforeEach, describe, expect, it, vi } from "vitest";

const { addDialogMock, messageMock, tMock } = vi.hoisted(() => ({
  addDialogMock: vi.fn(),
  messageMock: vi.fn(),
  tMock: (key: string) => key
}));

vi.mock("vue-i18n", () => ({
  useI18n: () => ({ t: tMock })
}));

vi.mock("@/utils/message", () => ({
  message: messageMock
}));

vi.mock("@/components/ReDialog", () => ({
  addDialog: addDialogMock,
  closeDialog: vi.fn()
}));

import { useCrudDialog } from "@/hooks/useCrudDialog";

interface FormInline {
  id?: number;
  name?: string;
}

const component = { template: "<div />" };

function openWith(
  onSubmit: (
    formInline: FormInline
  ) => Promise<boolean | void> | boolean | void,
  extra: Partial<
    Parameters<ReturnType<typeof useCrudDialog<FormInline>>["openDialog"]>[0]
  > = {}
) {
  const dialog = useCrudDialog<FormInline>();
  dialog.openDialog({
    title: "编辑应用",
    formInline: { id: 1, name: "app" },
    component,
    onSubmit,
    ...extra
  });
  return addDialogMock.mock.calls.at(-1)?.[0];
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useCrudDialog", () => {
  it("使用默认配置调用 addDialog", () => {
    openWith(() => true);

    expect(addDialogMock).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "编辑应用",
        width: "40%",
        draggable: true,
        fullscreenIcon: true,
        closeOnClickModal: false,
        props: { formInline: { id: 1, name: "app" } }
      })
    );
  });

  it("提交成功后关闭弹窗并提示成功", async () => {
    const onSubmit = vi.fn().mockResolvedValue(true);
    const dialogOptions = openWith(onSubmit, { successText: "保存成功" });
    const done = vi.fn();

    dialogOptions.beforeSure(done, { options: dialogOptions });

    await vi.waitFor(() => expect(done).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith({ id: 1, name: "app" }, undefined);
    expect(messageMock).toHaveBeenCalledWith("保存成功", { type: "success" });
  });

  it("提交返回 false 时不关闭弹窗", async () => {
    const dialogOptions = openWith(() => false);
    const done = vi.fn();

    dialogOptions.beforeSure(done, { options: dialogOptions });

    await Promise.resolve();
    expect(done).not.toHaveBeenCalled();
    expect(messageMock).not.toHaveBeenCalled();
  });

  it("提交异常时提示失败且不关闭弹窗", async () => {
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    const dialogOptions = openWith(() =>
      Promise.reject(new Error("save failed"))
    );
    const done = vi.fn();

    dialogOptions.beforeSure(done, { options: dialogOptions });

    await vi.waitFor(() =>
      expect(messageMock).toHaveBeenCalledWith("common.messages.editFailed", {
        type: "error"
      })
    );
    expect(done).not.toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });

  it("支持二次确认配置与隐藏底部按钮", () => {
    openWith(() => true, {
      confirmTitle: "确认保存？",
      hideFooter: true,
      formProps: { size: "small" }
    });

    expect(addDialogMock).toHaveBeenCalledWith(
      expect.objectContaining({
        hideFooter: true,
        popconfirm: { title: "确认保存？" }
      })
    );
  });

  it("配置 extraButtons 时渲染取消/确认/额外按钮并触发回调", async () => {
    const extraClick = vi.fn().mockResolvedValue(undefined);
    const dialogOptions = openWith(() => true, {
      confirmTitle: "确认保存？",
      extraButtons: [
        { label: "测试连接", type: "warning", onClick: extraClick }
      ]
    });
    const footerButtons = dialogOptions.footerButtons;

    expect(footerButtons).toHaveLength(3);
    expect(footerButtons[0].label).toBe("common.cancel");
    expect(footerButtons[1].label).toBe("common.confirm");
    expect(footerButtons[1].popconfirm).toEqual({ title: "确认保存？" });
    expect(footerButtons[2].label).toBe("测试连接");

    footerButtons[2].btnClick({
      dialog: { options: dialogOptions, index: 0 }
    });

    await vi.waitFor(() =>
      expect(extraClick).toHaveBeenCalledWith({
        formInline: { id: 1, name: "app" },
        formRef: undefined
      })
    );
  });
});
