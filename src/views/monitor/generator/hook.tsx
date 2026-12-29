import { message } from "@/utils/message";
import { useBlobExport } from "@/hooks/useBlobExport";
import { useCrudTable } from "@/hooks/useCrudTable";
import { CRUD } from "@/api/utils";
import {
  download,
  sync,
  getColumns,
  put,
  generate
} from "@/api/generator/generator";
import { getAllDepts } from "@/api/system/dict";
import { computed, ref, toRaw } from "vue";
import { useI18n } from "vue-i18n";
import { isString, isEmpty } from "@pureadmin/utils";
import { useMultiTagsStoreHook } from "@/store/modules/multiTags";
import { formatDateTime } from "@/utils/date";
import type { PageQuery } from "@/utils/http/ApiAbstract";
import {
  useRouter,
  useRoute,
  type LocationQueryRaw,
  type RouteParamsRaw,
  type RouteRecordName
} from "vue-router";

interface GeneratorQuery extends PageQuery {
  username?: string;
  name?: string;
}

interface GeneratorTable {
  id?: number | string;
  tableName: string;
  engine?: string;
  coding?: string;
  remark?: string;
  createTime?: Date;
}

export function useGenerator() {
  const { t } = useI18n();
  const dictsAll = ref([]);
  const changeList = ref<string[]>([]);
  const {
    formQuery,
    dataList,
    loading,
    pagination,
    onSearch,
    resetForm,
    handleSizeChange,
    handleCurrentChange,
    handleSelectionChange
  } = useCrudTable<GeneratorQuery, GeneratorTable>({
    url: "generator/tables",
    createQuery: () => ({
      username: "",
      name: "",
      size: 10,
      page: 0
    }),
    fetcher: async params => {
      const res = await CRUD.get<GeneratorTable, GeneratorQuery>(
        "generator/tables",
        {
          params: toRaw(params.params)
        }
      );
      //初始化dict
      await getAllDepts().then(data => {
        dictsAll.value = data.data;
      });
      return res;
    },
    onSelectionChange: rows => {
      changeList.value = rows.map(person => person.tableName);
    }
  });
  const columns = computed<TableColumnList>(() => [
    {
      type: "selection",
      align: "left"
    },
    {
      label: t("pages.monitor.generator.fields.tableName"),
      prop: "tableName",
      minWidth: 100
    },
    {
      label: t("pages.monitor.generator.fields.engine"),
      prop: "engine",
      minWidth: 140
    },
    {
      label: t("pages.monitor.generator.fields.charset"),
      prop: "coding",
      minWidth: 140
    },
    {
      label: t("common.remark"),
      prop: "remark",
      minWidth: 100
    },
    {
      label: t("common.createDate"),
      prop: "createTime",
      minWidth: 180,
      formatter: ({ createTime }) => formatDateTime(createTime)
    },
    {
      label: t("common.operation"),
      fixed: "right",
      slot: "operation"
    }
  ]);

  function handleOffline(row) {
    message(
      t("pages.monitor.generator.messages.offlineSuccess", {
        name: row.username
      }),
      { type: "success" }
    );
    onSearch();
  }

  const { exportClick: downloadCode } = useBlobExport(
    (name?: string) => download(name),
    {
      fileName: name => (name ? name + ".zip" : undefined)
    }
  );

  const syncCode = (syncList?: string[]) => {
    sync(syncList?.length > 0 ? syncList : changeList.value).then(() => {
      message(t("pages.monitor.generator.messages.syncSuccess"), {
        type: "success"
      });
      onSearch();
    });
  };

  const dataList1 = ref([]);

  const saveCode = () => {
    put(dataList1.value).then(() => {
      message(t("common.messages.saveSuccess"), {
        type: "success"
      });
    });
  };

  const columns1 = computed<TableColumnList>(() => [
    {
      type: "index",
      label: "index",
      hide: true,
      prop: "index"
    },
    {
      label: t("pages.monitor.generator.fields.columnName"),
      prop: "columnName"
    },
    {
      label: t("pages.monitor.generator.fields.columnType"),
      prop: "columnType"
    },
    {
      label: t("pages.monitor.generator.fields.columnRemark"),
      prop: "remark",
      cellRenderer: ({ row }) => <el-input v-model={row.remark} />
    },
    {
      label: t("pages.monitor.generator.fields.notNull"),
      prop: "notNull",
      cellRenderer: ({ row }) => <el-checkbox v-model={row.notNull} />
    },
    {
      label: t("pages.monitor.generator.fields.listShow"),
      prop: "listShow",
      cellRenderer: ({ row }) => <el-checkbox v-model={row.listShow} />
    },
    {
      label: t("pages.monitor.generator.fields.formShow"),
      prop: "formShow",
      cellRenderer: ({ row }) => <el-checkbox v-model={row.formShow} />
    },
    {
      label: t("pages.monitor.generator.fields.formType"),
      prop: "formType",
      cellRenderer: ({ row }) => (
        <el-select
          v-model={row.formType}
          filterable
          clearable
          size="small"
          placeholder={t("common.selectPlaceholder")}
        >
          <el-option
            label={t("pages.monitor.generator.options.input")}
            value="Input"
          />
          <el-option
            label={t("pages.monitor.generator.options.number")}
            value="Number"
          />
          <el-option
            label={t("pages.monitor.generator.options.textarea")}
            value="Textarea"
          />
          <el-option
            label={t("pages.monitor.generator.options.radio")}
            value="Radio"
          />
          <el-option
            label={t("pages.monitor.generator.options.select")}
            value="Select"
          />
          <el-option
            label={t("pages.monitor.generator.options.date")}
            value="Date"
          />
          <el-option
            label={t("pages.monitor.generator.options.password")}
            value="Password "
          />
        </el-select>
      )
    },
    {
      label: t("pages.monitor.generator.fields.queryType"),
      prop: "queryType",
      cellRenderer: ({ row }) => (
        <el-select
          v-model={row.queryType}
          filterable
          clearable
          size="small"
          placeholder={t("common.selectPlaceholder")}
        >
          <el-option label="=" value="=" />
          <el-option label="!=" value="!=" />
          <el-option label=">=" value=">=" />
          <el-option label="<=" value="<=" />
          <el-option label="Like" value="Like" />
          <el-option label="NotNull" value="NotNull" />
          <el-option label="BetWeen" value="BetWeen" />
        </el-select>
      )
    },
    {
      label: t("pages.monitor.generator.fields.dictName"),
      prop: "dictName",
      cellRenderer: ({ row }) => (
        <el-select
          v-model={row.dictName}
          filterable
          clearable
          size="small"
          type="date"
          placeholder={t("common.selectPlaceholder")}
        >
          {dictsAll.value.map(item => (
            <el-option
              key={item.id}
              label={item.remark === "" ? item.name : item.remark}
              value={item.name}
            />
          ))}
        </el-select>
      ),
      minWidth: 110
    }
  ]);

  function onAdd(tableName: string | any) {
    getColumns(tableName).then(data => {
      dataList1.value = data.data;
    });
  }

  function onDel(row) {
    const index = dataList1.value.indexOf(row);
    if (index !== -1) dataList1.value.splice(index, 1);
  }

  async function generateCode(name) {
    generate(name).then(() => {
      message(t("pages.monitor.generator.messages.generateSuccess"), {
        type: "success"
      });
    });
  }
  return {
    formQuery,
    loading,
    columns,
    dataList,
    pagination,
    changeList,
    columns1,
    dataList1,
    onAdd,
    onDel,
    onSearch,
    resetForm,
    handleOffline,
    handleSizeChange,
    handleCurrentChange,
    handleSelectionChange,
    downloadCode,
    syncCode,
    saveCode,
    generateCode
  };
}

export function useDetail() {
  const route = useRoute();
  const router = useRouter();
  const getParameter = isEmpty(route.params) ? route.query : route.params;

  function toDetail(
    parameter: RouteRecordName | LocationQueryRaw | RouteParamsRaw | any
  ) {
    // ⚠️ 这里要特别注意下，因为vue-router在解析路由参数的时候会自动转化成字符串类型，比如在使用useRoute().route.query或useRoute().route.params时，得到的参数都是字符串类型
    // 所以在传参的时候，如果参数是数字类型，就需要在此处 toString() 一下，保证传参跟路由参数类型一致都是字符串，这是必不可少的环节！！！
    Object.keys(parameter).forEach(param => {
      if (!isString(parameter[param])) {
        parameter[param] = parameter[param].toString();
      }
    });
    // 保存信息到标签页
    useMultiTagsStoreHook().handleTags("push", {
      name: parameter.name,
      query: parameter,
      apiName: parameter.apiName,
      meta: {
        title: {
          zh: `${parameter.id} - ${parameter.title}`,
          en: `${parameter.id} - ${parameter.title}`
        },
        // 如果使用的是非国际化精简版title可以像下面这么写
        // title: `No.${index} - 详情信息`,
        // 最大打开标签数
        dynamicLevel: 3
      }
    });
    // 路由跳转
    router.push({ name: parameter.name, query: parameter });
  }

  // 用于页面刷新，重新获取浏览器地址栏参数并保存到标签页
  const initToDetail = () => {
    if (getParameter) toDetail(getParameter);
  };

  return { toDetail, initToDetail, getParameter, router };
}
