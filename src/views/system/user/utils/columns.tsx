import { computed, type ComputedRef, type Ref } from "vue";
import type { useI18n } from "vue-i18n";
import { hideTextAtIndex } from "@pureadmin/utils";
import { baseUrlHello } from "@/api/utils";
import { formatDateTime } from "@/utils/date";
import { ReStatusTag } from "@/components/ReStatusTag";
import type { SwitchLoadMap, UserRow } from "./hookTypes";

interface IUserColumnsDeps {
  t: ReturnType<typeof useI18n>["t"];
  switchLoadMap: Ref<SwitchLoadMap>;
  switchStyle: ComputedRef<Record<string, string>>;
  onChange: (scope: { row: UserRow; index: number }) => void;
}

/** 用户列表表格列定义，仅依赖注入的响应式状态与回调，便于独立维护 */
export function createUserColumns(
  deps: IUserColumnsDeps
): ComputedRef<TableColumnList> {
  const { t, switchLoadMap, switchStyle, onChange } = deps;

  return computed<TableColumnList>(() => [
    {
      label: t("pages.system.user.fields.selection"), // 如果需要表格多选，此处label必须设置
      type: "selection",
      fixed: "left",
      reserveSelection: true // 数据刷新后保留选项
    },
    {
      label: t("pages.system.user.fields.userId"),
      prop: "id",
      width: 90
    },
    {
      label: t("pages.system.user.fields.avatar"),
      prop: "avatarPath",
      cellRenderer: ({ row }) => (
        <el-image
          fit="cover"
          preview-teleported={true}
          src={baseUrlHello(row.avatarPath)}
          preview-src-list={Array.of(baseUrlHello(row.avatarPath))}
          class="w-[24px] h-[24px] rounded-full align-middle"
        >
          {{
            error: () => (
              <el-image src={new URL("/logo.svg", import.meta.url).href} />
            )
          }}
        </el-image>
      ),
      width: 90
    },
    {
      label: t("pages.system.user.fields.username"),
      prop: "username",
      minWidth: 130
    },
    {
      label: t("pages.system.user.fields.nickName"),
      prop: "nickName",
      minWidth: 130
    },
    {
      label: t("pages.system.user.fields.gender"),
      prop: "gender",
      minWidth: 90,
      cellRenderer: ({ row }) => {
        const genderText =
          row.gender === "男"
            ? t("common.male")
            : row.gender === "女"
              ? t("common.female")
              : row.gender;
        return (
          <ReStatusTag
            value={row.gender}
            fallbackLabel={genderText}
            type={row.gender === "女" ? "danger" : "success"}
            options={[
              { value: "男", label: t("common.male"), type: "success" },
              { value: "女", label: t("common.female"), type: "danger" }
            ]}
          />
        );
      }
    },
    {
      label: t("pages.system.user.fields.dept"),
      prop: "dept.name",
      minWidth: 90
    },
    {
      label: t("pages.system.user.fields.phone"),
      prop: "phone",
      minWidth: 90,
      formatter: ({ phone }) => hideTextAtIndex(phone, { start: 3, end: 6 })
    },
    {
      label: t("pages.system.user.fields.email"),
      prop: "email",
      minWidth: 90
    },
    {
      label: t("common.status"),
      prop: "enabled",
      minWidth: 90,
      cellRenderer: scope => (
        <el-switch
          size={scope.props.size === "small" ? "small" : "default"}
          loading={switchLoadMap.value[scope.index]?.loading}
          v-model={scope.row.enabled}
          active-value={true}
          inactive-value={false}
          active-text={t("common.active")}
          inactive-text={t("common.locked")}
          inline-prompt
          style={switchStyle.value}
          onChange={() => onChange(scope as any)}
        />
      )
    },
    {
      label: t("common.createTime"),
      minWidth: 90,
      prop: "createTime",
      formatter: ({ createTime }) => formatDateTime(createTime)
    },
    {
      label: t("common.operation"),
      fixed: "right",
      minWidth: 200,
      slot: "operation"
    }
  ]);
}
