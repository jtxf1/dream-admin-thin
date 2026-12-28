import { $t } from "@/plugins/i18n";

export interface ListItem {
  avatar: string;
  title: string;
  datetime: string;
  type: string;
  description: string;
  status?: "primary" | "success" | "warning" | "info" | "danger";
  extra?: string;
}

export interface TabItem {
  key: string;
  name: string;
  list: ListItem[];
  emptyText: string;
}

export const noticesData: TabItem[] = [
  {
    key: "1",
    name: $t("status.pureNotify"),
    list: [],
    emptyText: $t("status.pureNoNotify")
  },
  {
    key: "2",
    name: $t("status.pureMessage"),
    list: [
      {
        avatar:
          "https://lf3-static.bytednsdoc.com/obj/eden-cn/vhibvk_dvsm/ljhwZthlaukjlkulzlp/download-windows.svg",
        title: $t("layout.notice.message1Title"),
        description: $t("layout.notice.message1Desc"),
        datetime: $t("layout.notice.today"),
        type: "2"
      },
      {
        avatar:
          "https://lf3-static.bytednsdoc.com/obj/eden-cn/vhibvk_dvsm/ljhwZthlaukjlkulzlp/download-windows.svg",
        title: $t("layout.notice.message2Title"),
        description: $t("layout.notice.message2Desc"),
        datetime: $t("layout.notice.yesterday"),
        type: "2"
      },
      {
        avatar:
          "https://lf3-static.bytednsdoc.com/obj/eden-cn/vhibvk_dvsm/ljhwZthlaukjlkulzlp/download-windows.svg",
        title: $t("layout.notice.message3Title"),
        description: $t("layout.notice.message3Desc"),
        datetime: $t("layout.notice.time"),
        type: "2"
      }
    ],
    emptyText: $t("status.pureNoMessage")
  },
  {
    key: "3",
    name: $t("status.pureTodo"),
    list: [
      {
        avatar: "",
        title: $t("layout.notice.todo1Title"),
        description: $t("layout.notice.todo1Desc"),
        datetime: "",
        extra: $t("layout.notice.dueSoon"),
        status: "danger",
        type: "3"
      },
      {
        avatar: "",
        title: $t("layout.notice.todo2Title"),
        description: $t("layout.notice.todo2Desc"),
        datetime: "",
        extra: $t("layout.notice.elapsed8Days"),
        status: "warning",
        type: "3"
      },
      {
        avatar: "",
        title: $t("layout.notice.todo3Title"),
        description: $t("layout.notice.todo3Desc"),
        datetime: "",
        extra: $t("layout.notice.inProgress"),
        type: "3"
      },
      {
        avatar: "",
        title: $t("layout.notice.todo4Title"),
        description: $t("layout.notice.todo4Desc"),
        datetime: "",
        extra: $t("layout.notice.notStarted"),
        status: "info",
        type: "3"
      }
    ],
    emptyText: $t("status.pureNoTodo")
  }
];
