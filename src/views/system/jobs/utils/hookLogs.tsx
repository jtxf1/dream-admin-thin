import { message } from "@/utils/message";
import type { PaginationProps } from "@pureadmin/table";
import { reactive, ref, onMounted, computed } from "vue";
import { useI18n } from "vue-i18n";
import type { LogsProps, FormQuery } from "./types";
import { CRUD } from "@/api/utils";
import { Code } from "@/views/editor/components";
import { addDialog } from "@/components/ReDialog";
import { ReStatusTag } from "@/components/ReStatusTag";

export function useDept() {
  const { t } = useI18n();
  //查询条件
  const formQuery = reactive<FormQuery>({ sort: "id,asc" });
  /** 请求URL */
  const crudURL = "jobs/logs";
  /** 表格数据 */
  const dataList = reactive([]);
  /** 表格加载状态 */
  const loading = ref(true);

  /** 分页配置 */
  const pagination = reactive<PaginationProps>({
    total: 10,
    pageSize: 10,
    pageSizes: [10, 20, 50],
    currentPage: 1,
    align: "left"
  });
  /** 表格索引 */
  const indexMethod = (index: number) => {
    return index + 1 + (pagination.currentPage - 1) * pagination.pageSize;
  };
  /**
   * 定义表头和数据格式
   */
  const columns = computed<TableColumnList>(() => [
    {
      type: "index",
      index: indexMethod
    },
    {
      label: t("pages.system.jobs.fields.jobName"),
      prop: "jobName",
      minWidth: 70
    },
    {
      label: t("pages.system.jobs.fields.beanName"),
      prop: "beanName",
      minWidth: 70
    },
    {
      label: t("pages.system.jobs.fields.methodName"),
      prop: "methodName",
      minWidth: 70
    },
    {
      label: t("pages.system.jobs.fields.params"),
      prop: "params",
      minWidth: 70
    },
    {
      label: "cron",
      prop: "cronExpression",
      minWidth: 70
    },
    {
      label: t("pages.system.jobs.fields.exceptionDetail"),
      prop: "exceptionDetail",
      minWidth: 70,
      cellRenderer: ({ row, props }) => (
        <ReStatusTag
          v-show={!row.isSuccess}
          size={props.size}
          type="danger"
          effect="dark"
          fallbackLabel={t("pages.system.jobs.logs.viewException")}
          onClick={() => onHideFooterClick(row)}
        />
      )
    },
    {
      label: t("pages.system.jobs.fields.time"),
      prop: "time",
      minWidth: 70,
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
      label: t("common.status"),
      prop: "isSuccess",
      minWidth: 70,
      cellRenderer: ({ row, props }) => (
        <ReStatusTag
          size={props.size}
          value={row.isSuccess}
          options={[
            {
              value: true,
              label: t("common.success"),
              type: "success"
            },
            {
              value: false,
              label: t("common.failed"),
              type: "danger"
            }
          ]}
        />
      )
    },
    {
      label: t("common.createDate"),
      prop: "createTime",
      minWidth: 110
    }
  ]);
  /**
   * 加载数据
   */
  async function onSearch() {
    dataList.splice(0, dataList.length);
    await CRUD.get<FormQuery, LogsProps>(crudURL, {
      params: formQuery
    }).then(res => {
      pagination.total = res.data.totalElements;
      dataList.push(...res.data.content);
    });
    /** 表格加载完成 */
    setTimeout(() => {
      loading.value = false;
    }, 500);
  }
  const exportClick = async () => {
    CRUD.download(crudURL);
    message(t("common.messages.exportSuccess"), {
      type: "success"
    });
  };
  /**
   * 分页大小
   * @param val pageSize
   */
  function handleSizeChange(val: number) {
    pagination.pageSize = val;
    formQuery.size = pagination.pageSize;
    onSearch();
  }
  /**
   * 第几页
   * @param val 第几页
   */
  function handleCurrentChange(val: number) {
    pagination.currentPage = val;
    formQuery.page = pagination.currentPage - 1;
    onSearch();
  }

  function onHideFooterClick(row) {
    addDialog({
      title: row.jobName,
      hideFooter: true,
      fullscreen: true,
      contentRenderer: () => (
        <p>
          <Code code={row?.exceptionDetail} type="type" />
        </p>
      )
    });
  }
  /** 页面初始化完成执行的函数 */
  onMounted(() => {
    onSearch();
  });

  return {
    formQuery,
    loading,
    columns,
    dataList,
    pagination,
    /** 搜索 */
    onSearch,
    /** 分页大小 */
    handleSizeChange,
    /** 第几页 */
    handleCurrentChange,
    /** 导出 */
    exportClick
  };
}
