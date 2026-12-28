import dayjs from "dayjs";
import { message } from "@/utils/message";
import { get, del } from "@/api/monitor/online";
import { computed, reactive, ref, onMounted, toRaw } from "vue";
import { useI18n } from "vue-i18n";
import type { PaginationProps } from "@pureadmin/table";
import { CRUD } from "@/api/utils";

export function useOnline() {
  const { t } = useI18n();
  const form = reactive({
    username: ""
  });
  const dataList = ref([]);
  const changeList = ref([]);
  const loading = ref(true);
  const pagination = reactive<PaginationProps>({
    total: 0,
    pageSize: 10,
    currentPage: 1,
    background: true
  });
  const columns = computed<TableColumnList>(() => [
    {
      type: "selection",
      align: "left"
    },
    {
      label: t("pages.monitor.online.fields.username"),
      prop: "userName",
      minWidth: 100
    },
    {
      label: t("pages.monitor.online.fields.nickName"),
      prop: "nickName",
      minWidth: 100
    },
    {
      label: t("pages.monitor.online.fields.dept"),
      prop: "dept",
      minWidth: 140
    },
    {
      label: t("pages.monitor.online.fields.loginIp"),
      prop: "ip",
      minWidth: 140
    },
    {
      label: t("pages.monitor.online.fields.loginAddress"),
      prop: "address",
      minWidth: 140
    },
    {
      label: t("pages.monitor.online.fields.browser"),
      prop: "browser",
      minWidth: 100
    },
    {
      label: t("pages.monitor.online.fields.loginTime"),
      prop: "loginTime",
      minWidth: 180,
      formatter: ({ loginTime }) =>
        dayjs(loginTime).format("YYYY-MM-DD HH:mm:ss")
    },
    {
      label: t("common.operation"),
      fixed: "right",
      slot: "operation"
    }
  ]);

  /**
   * 分页大小
   * @param val pageSize
   */
  function handleSizeChange(val: number) {
    pagination.pageSize = val;
    onSearch();
  }
  /**
   * 第几页
   * @param val 第几页
   */
  function handleCurrentChange(val: number) {
    pagination.currentPage = val;
    onSearch();
  }
  function handleSelectionChange(val) {
    changeList.value = val.map(person => person.id);
  }

  function handleOffline(row) {
    del([row?.id])
      .then(() => {
        message(
          t("pages.monitor.online.messages.offlineSuccess", {
            name: row.nickName
          }),
          { type: "success" }
        );
        onSearch();
      })
      .catch(() => {
        message(
          t("pages.monitor.online.messages.offlineFailed", {
            name: row.nickName
          }),
          { type: "error" }
        );
      });
  }
  function handleOfflineAll() {
    del(changeList.value)
      .then(() => {
        message(t("pages.monitor.online.messages.offlineAllSuccess"), {
          type: "success"
        });
        onSearch();
      })
      .catch(() => {
        message(t("pages.monitor.online.messages.offlineAllFailed"), {
          type: "error"
        });
      });
  }

  async function onSearch() {
    loading.value = true;
    const { data } = await get(toRaw(form));
    dataList.value = data.content;
    pagination.total = data.totalElements;

    loading.value = false;
  }

  const resetForm = formEl => {
    if (!formEl) return;
    formEl.resetFields();
    onSearch();
  };

  const exportClick = async () => {
    CRUD.download("auth/online");
    message(t("common.messages.exportSuccess"), {
      type: "success"
    });
  };
  onMounted(() => {
    onSearch();
  });

  return {
    form,
    loading,
    columns,
    dataList,
    pagination,
    onSearch,
    resetForm,
    handleOffline,
    handleSizeChange,
    handleCurrentChange,
    handleSelectionChange,
    handleOfflineAll,
    exportClick
  };
}
