import { message } from "@/utils/message";
import {
  get,
  delInfo,
  queryErrorLogDetail,
  type LogQueryCriteria
} from "@/api/monitor/log";
import type { PaginationProps } from "@pureadmin/table";
import { type Ref, computed, reactive, ref, onMounted, toRaw } from "vue";
import { useI18n } from "vue-i18n";
import { addDialog } from "@/components/ReDialog";
import { Code } from "@/views/editor/components";
import { ReStatusTag } from "@/components/ReStatusTag";
import { formatDateTime } from "@/utils/date";

export function useLog(tableRef: Ref) {
  const { t } = useI18n();
  const form = reactive({
    blurry: "",
    createTime: [],
    logType: ""
  });
  const dataList = ref([]);
  const loading = ref(true);
  const selectedNum = ref(0);

  const pagination = reactive<PaginationProps>({
    total: 0,
    pageSize: 10,
    pageSizes: [10, 20, 50],
    currentPage: 1,
    background: true
  });
  const columns = computed<TableColumnList>(() => [
    {
      type: "expand",
      slot: "expand"
    },
    {
      label: t("pages.monitor.log.fields.username"),
      prop: "username",
      minWidth: 100
    },
    {
      label: t("pages.monitor.log.fields.loginIp"),
      prop: "requestIp",
      minWidth: 140
    },
    {
      label: t("pages.monitor.log.fields.loginAddress"),
      prop: "address",
      minWidth: 140
    },
    {
      label: t("common.description"),
      prop: "description",
      minWidth: 100
    },
    {
      label: t("pages.monitor.log.fields.browser"),
      prop: "browser",
      minWidth: 100
    },
    {
      label: t("pages.monitor.log.fields.requestTime"),
      prop: "time",
      minWidth: 100,
      cellRenderer: ({ row, props }) => (
        <ReStatusTag
          size={props.size}
          value={row.time <= 100}
          options={[
            {
              value: true,
              label: row.time + "ms",
              type: "success"
            },
            {
              value: false,
              label: row.time + "ms",
              type: "warning"
            }
          ]}
        />
      )
    },
    {
      label: t("pages.monitor.log.fields.requestType"),
      prop: "logType",
      minWidth: 100,
      cellRenderer: ({ row, props }) => (
        <ReStatusTag
          size={props.size}
          value={row.logType}
          fallbackLabel={row.logType}
          options={[
            {
              value: "INFO",
              label: row.logType,
              type: "success"
            },
            {
              value: "ERROR",
              label: row.logType,
              type: "danger"
            }
          ]}
        />
      )
    },
    {
      label: t("common.createTime"),
      prop: "createTime",
      minWidth: 180,
      formatter: ({ loginTime }) => formatDateTime(loginTime)
    },
    {
      label: t("pages.monitor.log.fields.exceptionDetail"),
      prop: "exceptionDetail",
      minWidth: 180,
      cellRenderer: ({ row, props }) => (
        <ReStatusTag
          v-show={row.logType === "ERROR"}
          size={props.size}
          type="danger"
          effect="dark"
          fallbackLabel={t("pages.monitor.log.actions.viewException")}
          onClick={() => onHideFooterClick(row)}
        />
      )
    }
  ]);

  function handleSizeChange(val: number) {
    pagination.pageSize = val;
    onSearch();
  }

  function handleCurrentChange(val: number) {
    pagination.currentPage = val;
    onSearch();
  }

  /** 当CheckBox选择项发生变化时会触发该事件 */
  function handleSelectionChange(val) {
    selectedNum.value = val.length;
    // 重置表格高度
    tableRef.value.setAdaptive();
  }

  /** 取消选择 */
  function onSelectionCancel() {
    selectedNum.value = 0;
    // 用于多选表格，清空用户的选择
    tableRef.value.getTableRef().clearSelection();
  }

  /** 清空日志 */
  function clearAll() {
    delInfo()
      .then(() => {
        // 根据实际业务，调用接口删除所有日志数据
        message(t("pages.monitor.log.messages.clearSuccess"), {
          type: "success"
        });
        onSearch();
      })
      .catch(err => {
        // 根据实际业务，调用接口删除所有日志数据
        message(err.message, {
          type: "error"
        });
      });
  }

  async function onSearch() {
    loading.value = true;
    const forms: LogQueryCriteria = toRaw(form);
    forms.page = pagination.currentPage - 1;
    forms.size = pagination.pageSize;
    const { data } = await get(forms);

    dataList.value = data?.content;
    pagination.total = data?.totalElements;

    loading.value = false;
  }

  function onHideFooterClick(row) {
    queryErrorLogDetail(row.id).then(res => {
      addDialog({
        title: row.description,
        hideFooter: true,
        fullscreen: true,
        contentRenderer: () => (
          <p>
            <Code code={res?.data?.exception} type="type" />
          </p>
        )
      });
    });
  }
  const resetForm = formEl => {
    if (!formEl) return;
    formEl.resetFields();
    onSearch();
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
    selectedNum,
    onSearch,
    clearAll,
    resetForm,
    handleSizeChange,
    onSelectionCancel,
    handleCurrentChange,
    handleSelectionChange
  };
}
