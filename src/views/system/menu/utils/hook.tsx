import editForm from "../form.vue";
import { handleTree } from "@/utils/tree";
import { message } from "@/utils/message";
import {
  get,
  add,
  edit,
  del,
  download,
  type MenuQueryCriteria
} from "@/api/system/menu";
import { transformI18n } from "@/plugins/i18n";
import { addDialog } from "@/components/ReDialog";
import { computed, reactive, ref, onMounted, h } from "vue";
import { useI18n } from "vue-i18n";
import type { FormItemProps } from "../utils/types";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import { ReStatusTag, type IStatusTagOption } from "@/components/ReStatusTag";
import { cloneDeep, isAllEmpty, deviceDetection } from "@pureadmin/utils";

export function useMenu() {
  const { t } = useI18n();
  const form = reactive<MenuQueryCriteria>({
    title: ""
  });

  const formRef = ref();
  const dataList = ref([]);
  const loading = ref(true);

  const menuTypeOptions = computed<IStatusTagOption[]>(() => [
    {
      value: 0,
      label: t("pages.system.menu.options.menuType.menu"),
      type: "primary"
    },
    {
      value: 1,
      label: t("pages.system.menu.options.menuType.iframe"),
      type: "warning"
    },
    {
      value: 2,
      label: t("pages.system.menu.options.menuType.external"),
      type: "danger"
    },
    {
      value: 3,
      label: t("pages.system.menu.options.menuType.button"),
      type: "info"
    }
  ]);

  const columns = computed<TableColumnList>(() => [
    {
      label: t("pages.system.menu.fields.menuName"),
      prop: "title",
      align: "left",
      cellRenderer: ({ row }) => (
        <>
          <span class="inline-block mr-1">
            {h(useRenderIcon(row.icon), {
              style: { paddingTop: "1px" }
            })}
          </span>
          <span>{transformI18n(row.title)}</span>
        </>
      )
    },
    {
      label: t("pages.system.menu.fields.menuType"),
      prop: "menuType",
      width: 100,
      cellRenderer: ({ row, props }) => (
        <ReStatusTag
          size={props.size}
          effect="plain"
          value={row.menuType}
          options={menuTypeOptions.value}
        />
      )
    },
    {
      label: t("pages.system.menu.fields.routePath"),
      prop: "path"
    },
    {
      label: t("pages.system.menu.fields.componentPath"),
      prop: "component",
      formatter: ({ path, component }) =>
        isAllEmpty(component) ? path : component
    },
    {
      label: t("pages.system.menu.fields.auths"),
      prop: "auths"
    },
    {
      label: t("common.sort"),
      prop: "rank",
      width: 100
    },
    {
      label: t("pages.system.menu.fields.hidden"),
      prop: "showLink",
      formatter: ({ showLink }) =>
        showLink ? t("common.no") : t("common.yes"),
      width: 100
    },
    {
      label: t("common.createTime"),
      prop: "createTime"
    },
    {
      label: t("common.operation"),
      fixed: "right",
      width: 210,
      slot: "operation"
    }
  ]);

  function handleSelectionChange() {}

  function resetForm(formEl) {
    if (!formEl) return;
    formEl.resetFields();
    onSearch();
  }

  async function onSearch() {
    loading.value = true;
    try {
      const { data } = await get(form); // 这里是返回一维数组结构，前端自行处理成树结构，返回格式要求：唯一id加父节点parentId，parentId取父节点id
      let newData = data;
      if (!isAllEmpty(form.title)) {
        // 前端搜索菜单名称
        newData = newData.filter(item =>
          transformI18n(item.title).includes(form.title)
        );
      }
      dataList.value = handleTree(newData); // 处理成树结构
    } catch (error) {
      message(
        t("pages.system.menu.messages.fetchFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
    } finally {
      loading.value = false;
    }
  }

  function formatHigherMenuOptions(treeList) {
    if (!treeList || !treeList.length) return [];
    const newTreeList = [];
    for (let i = 0; i < treeList.length; i++) {
      const item = { ...treeList[i] };
      item.title = transformI18n(item.title);
      if (item.children) {
        item.children = formatHigherMenuOptions(item.children);
      }
      newTreeList.push(item);
    }
    return newTreeList;
  }

  function openDialog(mode: "add" | "edit" = "add", row?: FormItemProps) {
    addDialog({
      title:
        mode === "add"
          ? t("pages.system.menu.actions.addMenu")
          : t("pages.system.menu.dialogs.editMenu"),
      props: {
        formInline: {
          id: row?.id,
          menuType: row?.menuType ?? 0,
          higherMenuOptions: formatHigherMenuOptions(cloneDeep(dataList.value)),
          parentId: row?.parentId ?? 0,
          title: row?.title ?? "",
          name: row?.name ?? "",
          path: row?.path ?? "",
          component: row?.component ?? "",
          rank: row?.rank ?? 99,
          redirect: row?.redirect ?? "",
          icon: row?.icon ?? "",
          extraIcon: row?.extraIcon ?? "",
          enterTransition: row?.enterTransition ?? "",
          leaveTransition: row?.leaveTransition ?? "",
          activePath: row?.activePath ?? "",
          auths: row?.auths ?? "",
          frameSrc: row?.frameSrc ?? "",
          frameLoading: row?.frameLoading ?? true,
          keepAlive: row?.keepAlive ?? false,
          hiddenTag: row?.hiddenTag ?? false,
          fixedTag: row?.fixedTag ?? false,
          showLink: row?.showLink ?? true,
          showParent: row?.showParent ?? false,
          subCount: row?.subCount
        }
      },
      width: "45%",
      draggable: true,
      fullscreen: deviceDetection(),
      fullscreenIcon: true,
      closeOnClickModal: false,
      contentRenderer: () => h(editForm, { ref: formRef, formInline: null }),
      beforeSure: async (done, { options }) => {
        const FormRef = formRef.value.getRef();
        const curData = options.props.formInline as FormItemProps;
        try {
          const valid = await new Promise(resolve => {
            FormRef.validate(valid => resolve(valid));
          });
          if (valid) {
            // 表单规则校验通过
            const processedData = replaceEmptyStrings(curData);
            if (mode === "add") {
              await add(processedData);
            } else {
              await edit(processedData);
            }
            message(
              t(
                mode === "add"
                  ? "pages.system.menu.messages.addSuccess"
                  : "pages.system.menu.messages.editSuccess",
                { name: transformI18n(curData.title) }
              ),
              {
                type: "success"
              }
            );
            done(); // 关闭弹框
            onSearch(); // 刷新表格数据
          }
        } catch (error) {
          message(
            t("common.messages.operationFailed", {
              error: error.message || t("common.messages.unknownError")
            }),
            {
              type: "error"
            }
          );
        }
      }
    });
  }

  async function handleDelete(row) {
    try {
      await del([row.id]);
      message(
        t("pages.system.menu.messages.deleteSuccess", {
          name: transformI18n(row.title)
        }),
        {
          type: "success"
        }
      );
      onSearch();
    } catch (error) {
      message(
        t("pages.system.menu.messages.deleteFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
    }
  }
  /**
   * 遍历对象的所有属性，将值为空字符串的属性替换为null。
   * @param curData 输入的对象
   * @returns 处理后的新对象
   */
  function replaceEmptyStrings(
    curData: Record<string, any>
  ): Record<string, any> {
    // 检查curData是否为对象且非空
    if (
      curData === null ||
      curData === undefined ||
      typeof curData !== "object" ||
      Array.isArray(curData)
    ) {
      // 如果不是对象或为null/undefined，直接返回原值
      return curData;
    }

    // 创建一个新对象，避免直接修改原始数据
    const newData = { ...curData };

    // 使用Object.keys()获取对象的所有键
    const keys = Object.keys(newData);

    // 使用for...of循环遍历键
    for (const key of keys) {
      // 检查属性值是否为空字符串
      if (newData[key] === "") {
        // 如果是空字符串，则修改为null
        newData[key] = null;
      }
    }

    // 返回处理后的新对象
    return newData;
  }
  const exportClick = async () => {
    try {
      const response: Blob = await download(form);
      const a = document.createElement("a");
      const url = window.URL.createObjectURL(response); // 创建媒体流 url ，详细了解可自己查 URL.createObjectURL（推荐 MDN ）

      a.href = url;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      a.parentNode.removeChild(a);
      window.URL.revokeObjectURL(url); // 删除创建的媒体流 url 对象

      message(t("pages.system.menu.messages.exportSuccess"), {
        type: "success"
      });
    } catch (error) {
      message(
        t("pages.system.menu.messages.exportFailed", {
          error: error.message || t("common.messages.unknownError")
        }),
        {
          type: "error"
        }
      );
    }
  };

  onMounted(() => {
    onSearch();
  });

  return {
    form,
    loading,
    columns,
    dataList,
    /** 搜索 */
    onSearch,
    /** 重置 */
    resetForm,
    /** 新增、修改菜单 */
    openDialog,
    /** 删除菜单 */
    handleDelete,
    handleSelectionChange,
    exportClick
  };
}
