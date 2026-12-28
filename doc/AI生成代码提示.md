# AI 生成代码提示

> 基于仓库实际代码归纳；遵循现有目录、类型、请求层与组件模式，勿虚构模块或依赖。

## 1. 技术栈与环境

- `dream-admin-thin`：Vue 3 + TS 后台（vue-pure-admin 精简版 i18n）。实装 Vue 3.5、TS 6.0、Vite 8.4、Vue Router 5.7、Pinia 4.1、Element Plus 2.14；依赖多写 `latest`，以 lock 为准。
- 主要库：axios、@pureadmin/table|descriptions|utils、@vueuse/core、dayjs、echarts、js-cookie、jsencrypt、wangeditor、codemirror、@zxcvbn-ts/core、vue-i18n、Tailwind CSS v4；其余 localforage、mitt、nprogress、pinyin-pro、qrcode、sortablejs、animate.css、vue-tippy、typeit、responsive-storage。
- 运行：`.nvmrc` 为 v26.14.0；engines node `^20.9.0 || >=25.14.0`、pnpm `>=11`；仅允许 pnpm。
- 环境：`.env` 定义 `VITE_PORT=8848`、`VITE_HIDE_HOME=false`；`.env.development` 定义 `VITE_APP_BASE_API=http://localhost:8888/`、`VITE_APP_WS_API=ws://localhost:8888/`、`VITE_PUBLIC_PATH=/`、`VITE_ROUTER_HISTORY=hash`。
- 别名 `@`→`src`、`@build`→`build`；代理 `/api`、`/auth`、`/auth/sse`、`/avatar`、`/file`、`/ws`、`/hello`（SSE 禁压缩/缓冲）。

## 2. 目录与命名

- `src/api/<domain>/<entity>.ts`：按域分目录（system、monitor、maint、sys-tools、tools、generator；另有 login.ts、routes.ts、utils.ts）。
- `src/views/<模块>/<页面>/index.vue`；表单 `form.vue` 或 `form/index.vue`；逻辑 `utils/hook.tsx`、类型 `types.ts`、规则 `rule.ts`，可附 `info.tsx`、`reset.css`。
- `src/components/ReXxx/`：PascalCase + Re 前缀，`index.ts` 用 `withInstall` 导出，实现在 `src/index.vue|tsx`（ReSearchForm、ReTableActions、ReTableOperation、ReDeptTree、ReDialog、RePureTableBar、ReCol、ReAuth、RePerms、ReIcon 等）。
- 全局注册：main.ts 注册 `IconifyIconOffline`、`IconifyIconOnline`、`FontIcon`、`Auth`、`Perms`；Element Plus 由 `plugins/elementPlus.ts` 全局注册；业务组件需显式 import。
- `src/store/modules/*.ts`：Pinia id `pure-xxx`，导出 `useXxxStoreHook()`（用 `store/utils.ts` 的 `store`）。
- `src/router/modules/*.ts` 自动 glob 收集，`remaining.ts` 不参与菜单；`src/directives/` 自动注册 v-auth/v-perms/v-copy/v-longpress/v-optimize/v-ripple。
- `src/utils/` 含 `http/`（Axios 封装/拦截器）、`errorHandling/`、auth.ts、tree.ts、theme.ts、message.ts、exportUtil.ts、rsaEncrypt.ts。
- `locales/zh-CN.yaml`、`en.yaml`；`mock/*.ts`（fake-server）；`types/*.d.ts` 全局类型；`public/platform-config.json` 必须存在。

## 3. 路由、菜单、权限、登录

- 静态模块仅 home、about、utools、userInfo、remaining；system、monitor、maint、sys-tools 等业务页走后端动态路由。
- `CachingAsyncRoutes=true` 时 `initRouter()` 调 `Menu.menusBuild()`（GET /api/menus/build）；否则 `getAsyncRoutes()`（/get-async-routes，mock 返回空）。
- 动态组件由 `import.meta.glob("/src/views/**/*.{vue,tsx}")` 按后端 `component`（无则 `path`）匹配，路径须与后端一致；路由 `name` 唯一且建议与 `defineOptions({name})` 一致以支持 keep-alive。
- 三级及以上路由扁平为两级（keep-alive 仅二级）；meta 见 `types/router.d.ts`：`title` 必填，可选 `icon/showLink/roles/auths/keepAlive/frameSrc/fixedTag/rank` 等。
- 新增静态路由：`satisfies RouteConfigsTable`，`Layout = () => import("@/layout/index.vue")`，标题用 `$t()` 并补两份 locale，排序用 `router/enums.ts` 的 rank。
- 页面权限 `meta.roles` 与用户 roles 取交集；按钮权限 `meta.auths` + `v-auth`/`hasAuth`，或 `permissions` + `hasPerms`/`<Auth>`/`<Perms>`，超管 `*:*:*`。
- 刷新动态路由时，守卫在 `initRouter()` 成功后返回 `{ path: to.fullPath, replace: true }` 重新导航，勿破坏（否则白屏/死循环）。
- 登录：`/auth/code` 取验证码（uuid/img），`/auth/login` 登录，密码用 `rsaEncrypt.encrypt()` RSA 加密；token 存 Cookie `authorized-token`（Base64）+ localStorage `user-info`，`multiple-tabs` Cookie 维持多标签登录态。

## 4. 接口与数据约定

- `http.request<T>(method,url,params?,config?)`，响应拦截器返回 `response.data`，T 通常为 `ApiAbstract<T>`。
- `ApiAbstract<T>`=`{status,timestamp,message,data}`；分页 data 为 `Page<T>`=`{content:T[],totalElements?}`；`PageQuery`=`{page(0-based,默认0),size(10),sort("id,asc"),createTime}`。
- URL 工具：`baseUrlApi`(/api/)、`baseUrlAuth`(/auth/)、`baseUrlAvatar`、`baseUrlHello`；API 模块常导出 get/add/del/edit/download，入参 `Partial<T>`/查询条件类，返回 `Promise<ApiAbstract<T>>`。
- `api/utils.ts` 的 `CRUD`：main.ts 启动 `setHttpClient(http)`；get 返回 `ApiAbstract<Page<T>>`，post/put/delete 返回 `ApiAbstract<T>`，download 拼 `/download` 下载 `.xls`；新接口与同模块现有风格一致。
- 拦截器自动加 `Authorization: Bearer <token>`；白名单 `/refresh-token`、`/login`、`/auth`、`/auth/*`、`/i/*`。
- 错误处理：拦截器默认 `handleError` 弹 `ElMessage`，401 清 token 跳登录，403/404/500 跳转；页面自行提示时传 `errorHandlerConfig:{showMessage:false}` 防重复。
- 分页：UI `currentPage` 从 1 开始，请求 `page=currentPage-1`；取 `res.data.content` 与 `res.data.totalElements`。
- 密码相关提交前 `encrypt()`；下载用 `responseType:"blob"`；mock 仅 `asyncRoutes.ts`（`defineFakeRoute` 返回 `{success:true,data:[]}`）。

## 5. 页面与组件写法

- SFC 用 `<script setup lang="ts">`；页面 `defineOptions({name})`；表单 `withDefaults(defineProps<FormProps>(),{...})` + `defineExpose({getRef})`；复杂逻辑抽 `utils/hook.tsx`，可用 JSX/TSX 写 cellRenderer、弹窗内容。
- 列表：`ReDeptTree`/`ReSearchForm` + `ReTableActions` + `ReTableOperation` + `PureTableBar` + `@pureadmin/table`；hook 返回 form/loading/columns(`TableColumnList`)/dataList/pagination(`PaginationProps`)/selectedNum/onSearch/resetForm/openDialog/handleDelete 等；表格用 `tableRef.value.setAdaptive()`/`getTableRef().getSelectionRows()`/`clearSelection()`。
- 表单：`el-form` + `ReCol`（`:value="12" :xs="24" :sm="24"`）；规则在 `utils/rule.ts`（`FormRules`、`isPhone`/`isEmail`）；弹窗用 `ReDialog.addDialog({title,props,contentRenderer:({options})=>h(EditForm,...),beforeSure})`，校验后调接口刷新。
- 样式：优先 Tailwind v4 工具类（`tailwind.css` 有 flex-c/flex-ac/flex-bc/navbar-bg-hover，主题色映射 Element Plus 变量，暗色 `dark:`）；复杂样式用 scoped SCSS 并遵守 stylelint 排序。
- 图标：全局 `IconifyIconOffline`/`IconifyIconOnline`/`FontIcon`，如 `ep:home-filled`、`ri:add-circle-line`；离线图标在 `ReIcon/src/offlineIcon.ts`，`~icons` 导入必须带 `?raw`；`IconifyIconOffline` 的 icon 支持字符串/组件对象。
- 反馈：`message(text,{type,duration})`（封装 ElMessage，默认 antd、2000ms）、`ElMessageBox.confirm`；日期用 dayjs；常用 `@pureadmin/utils` 的 cloneDeep/isAllEmpty/getKeyList/hideTextAtIndex；树用 `utils/tree.handleTree`。

## 6. 代码风格与关键约束

- Prettier：双引号、分号、2 空格、无尾逗号、`arrowParens:"avoid"`、`printWidth:80`、`endOfLine:"lf"`。
- ESLint：`prettier/prettier` error；未用变量报错但 `_` 开头忽略；TS 强制 `consistent-type-imports`；`no-explicit-any`、`no-non-null-assertion`、`ban-ts-comment` 关闭；Vue 要求 `html-self-closing` 全部自闭合，`multi-word-component-names`/`require-default-prop`/`require-explicit-emits`/`no-v-html` 关闭；`lint:eslint` 带 `--max-warnings 0`。
- Stylelint：standard + html/vue + recess-order + standard-scss；`selector-class-pattern`、`no-descending-specificity` 关闭；允许 `:deep`/`:global`；集成 prettier。
- TS：`strict:false`、`strictFunctionTypes:false`、`noImplicitThis:true`、`skipLibCheck:true`、`allowJs:false`、`moduleResolution:"bundler"`；全局类型在 `types/*.d.ts`（RouteConfigsTable、CustomizeRouteMeta、ToRouteType、TableColumnList、ViteEnv、PlatformConfigs），无需手动导入。
- Vue Router 5 的 `RouteMeta` 继承 `Record<PropertyKey, unknown>`，访问自定义 meta 或转 `ToRouteType` 可能需 `as unknown as ToRouteType`。
- `@zxcvbn-ts/core` 用 `new ZxcvbnFactory()` 实例的 `check()`；`@wangeditor/editor-for-vue` 必须保持 `next`（Vue 3 版 5.1.x），不能改 `latest`。
- 新增环境变量同步 `types/global.d.ts` 的 `ViteEnv`，必要时在 `build/utils.ts` 的 `wrapperEnv` 加默认值。
- `config/index.ts` 挂载前 axios 请求 `${VITE_PUBLIC_PATH}platform-config.json`，缺失抛错；平台配置优先改该 JSON。
- 构建：`pnpm build` 用 terser 去 console/debugger；分包 vendor/element/echarts/editor/utils；fake-server 开发生产均启用（`enableProd:true`）；i18n 仅扫描 `locales/**`。
- 提交：Conventional Commits（feat/fix/perf/style/docs/test/refactor/build/ci/chore/revert/wip/workflow/types/release）；lint-staged 跑 prettier/eslint/stylelint。

## 7. 命令与测试

- 开发 `pnpm dev`（端口 8848，host 0.0.0.0，自动打开，max-old-space-size=4096）；构建/预览 `pnpm build`（删 dist，max-old-space-size=8192）、`build:staging`、`preview`、`preview:build`、`report`（生成 report.html）。
- 检查 `pnpm typecheck`（`tsc --noEmit && vue-tsc --noEmit --skipLibCheck`）；`pnpm lint`（eslint→prettier→stylelint，可单独跑 `lint:eslint`/`lint:prettier`/`lint:stylelint`）。
- 测试 `pnpm test`（vitest run）、`test:watch`、`test:coverage`；vitest 用 jsdom、`globals:true`、别名 `@`，include 仅 `src/__tests__/**/*.test.ts`，新测试放该目录（`src/utils/tableHeightOptimizer.test.ts` 不在范围）。
- 开发代理默认 localhost:8888，登录含图形验证码，勿依赖纯自动化登录；无后端时用静态检查、单测、构建验证。

## 8. 检查清单

1. 复用现有依赖/工具，优先改现有文件，不改无关业务代码。
2. 新页面按 views/<模块>/<页面>/index.vue + utils/hook.tsx + types.ts + rule.ts 组织，路径匹配后端动态组件；接口按 ApiAbstract<Page<T>> 处理，页码 1→0。
3. 静态路由/菜单/国际化同步两份 locale，路由 name 与页面 name 一致。
4. 遵守 Re 前缀、`<script setup lang="ts">` 与 Prettier/ESLint/Stylelint；完成后跑 `pnpm typecheck`、相关 lint 与测试。
