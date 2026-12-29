import { beforeEach, describe, expect, it, vi } from "vitest";

const { openCrudDialogMock, crudMock, messageMock, tMock } = vi.hoisted(() => ({
  openCrudDialogMock: vi.fn(),
  crudMock: {
    post: vi.fn(),
    put: vi.fn()
  },
  messageMock: vi.fn(),
  tMock: (key: string) => key
}));

vi.mock("vue-i18n", () => ({
  useI18n: () => ({ t: tMock })
}));

vi.mock("@/utils/message", () => ({
  message: messageMock
}));

vi.mock("@/api/utils", () => ({
  CRUD: crudMock
}));

vi.mock("@/hooks/useCrudDialog", () => ({
  useCrudDialog: () => ({ openDialog: openCrudDialogMock })
}));

import { useCrudFormDialog } from "@/hooks/useCrudFormDialog";

const component = { template: "<div />" };
const formInstance = { validate: vi.fn().mockResolvedValue(true) };

function createDialog() {
  const onSearch = vi.fn();
  const dialog = useCrudFormDialog<{ id?: number; name?: string }, any>(
    {
      url: "app",
      component,
      i18nPrefix: "pages.maint.app",
      createFormInline: (mode, row) => ({
        id: mode === "copy" ? null : row?.id,
        name: mode === "copy" ? null : row?.name
      }),
      copyWithoutSubmit: true
    },
    onSearch
  );
  return { dialog, onSearch };
}

beforeEach(() => {
  vi.clearAllMocks();
  crudMock.post.mockResolvedValue({});
  crudMock.put.mockResolvedValue({});
  formInstance.validate.mockResolvedValue(true);
});

describe("useCrudFormDialog", () => {
  it("新增时提交数据、提示成功并刷新列表", async () => {
    const { dialog, onSearch } = createDialog();

    dialog.openDialog("add", { id: 1, name: "app" });
    const options = openCrudDialogMock.mock.calls.at(-1)?.[0];

    await options.onSubmit({ id: undefined, name: "new-app" }, formInstance);

    expect(options.title).toBe("pages.maint.app.dialogs.addTitle");
    expect(options.confirmTitle).toBe("pages.maint.app.dialogs.addConfirm");
    expect(crudMock.post).toHaveBeenCalledWith("app", {
      data: { id: undefined, name: "new-app" }
    });
    expect(messageMock).toHaveBeenCalledWith(
      "pages.maint.app.messages.addSuccess",
      { type: "success" }
    );
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it("编辑时调用 put 并使用 edit 文案", async () => {
    const { dialog } = createDialog();

    dialog.openDialog("edit", { id: 1, name: "old-app" });
    const options = openCrudDialogMock.mock.calls.at(-1)?.[0];

    await options.onSubmit({ id: 1, name: "new-app" }, formInstance);

    expect(crudMock.put).toHaveBeenCalledWith("app", {
      data: { id: 1, name: "new-app" }
    });
    expect(messageMock).toHaveBeenCalledWith(
      "pages.maint.app.messages.editSuccess",
      { type: "success" }
    );
  });

  it("复制模式校验后跳过提交", async () => {
    const { dialog, onSearch } = createDialog();

    dialog.openDialog("copy", { id: 1, name: "app" });
    const options = openCrudDialogMock.mock.calls.at(-1)?.[0];

    const result = await options.onSubmit({ name: null }, formInstance);

    expect(result).toBe(false);
    expect(crudMock.post).not.toHaveBeenCalled();
    expect(messageMock).not.toHaveBeenCalled();
    expect(onSearch).not.toHaveBeenCalled();
  });

  it("校验不通过时不提交", async () => {
    const { dialog } = createDialog();
    formInstance.validate.mockResolvedValue(false);

    dialog.openDialog("add");
    const options = openCrudDialogMock.mock.calls.at(-1)?.[0];

    const result = await options.onSubmit({ name: "app" }, formInstance);

    expect(result).toBe(false);
    expect(crudMock.post).not.toHaveBeenCalled();
  });
});
