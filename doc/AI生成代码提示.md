# AI 生成代码提示

> 适用范围：`dream-admin-thin`（Vue 3 + TypeScript 后台管理系统，基于 vue-pure-admin 精简版 i18n 分支扩展）
> 核对基准：当前仓库工作区代码（2026-12-30，基准提交 `aee3866`）
> 使用原则：以下内容均以仓库实际代码为准；依赖版本以 `pnpm-lock.yaml` 为准；生成代码前先核对相关文件，禁止虚构目录、接口、组件或依赖。

## 1. 技术栈与环境

### 1.1 技术栈与实装版本

- 框架：Vue `3.5.48`、TypeScript `6.0.3`、Vite `8.4.4`、Vue Router `5.7.6`、Pinia `4.1.1`、Element Plus `2.14.10`、Tailwind CSS `4.3.5`。
- 主要依赖：axios `1.22.0`、dayjs `1.11.23`、echarts `6.1.0`、@pureadmin/table、@pureadmin/descriptions、@pureadmin/utils、@vueuse/core、@vueuse/motion、js-cookie、jsencrypt、wangeditor、codemirror、@zxcvbn-ts/core、vue-i18n、localforage、mitt、nprogress、pinyin-pro、qrcode、sortablejs、animate.css、vue-tippy、typeit、responsive-storage、vitest `5.1.2`。
- `package.json` 中所有依赖已固定为 `^x.y.z`（不再使用 `latest`），`@wangeditor/editor-for-vue` 固定为 `next`（Vue 3 版 5.1.x，禁止改回 `latest`），`typescript` 为 `^6.0.3`。实际版本一律以 `pnpm-lock.yaml` 为准，且锁文件已纳入版本控制。
- 包管理器：仅允许 pnpm（`preinstall` 执行 `npx only-allow pnpm`）；`engines` 要求 node `^20.9.0 || >=25.14.0`、pnpm `>=11`；`.nvmrc` 为 `v26.14.0`。

### 1.2 环境变量与代理

- `.env`：`VITE_PORT=8848`、`VITE_HIDE_HOME=false`。
- `.env.development`：`ENV=development`、`VITE_PORT=8848`、`VITE_APP_BASE_API=http://localhost:8888/`、`VITE_APP_WS_API=ws://localhost:8888/`、`VITE_PUBLIC_PATH=/`、`VITE_ROUTER_HISTORY=hash`、`VUE_CLI_BABEL_TRANSPILE_MODULES=true`。
- 仓库当前没有 `.env.production` / `.env.staging` 文件；未配置的变量由 `build/utils.ts` 的 `wrapperEnv()` 提供默认值：`VITE_PORT=8848`、`VITE_PUBLIC_PATH=""`、`VITE_ROUTER_HISTORY=""`、`VITE_CDN=false`、`VITE_HIDE_HOME="false"`、`VITE_COMPRESSION="both-clear"`、`VITE_APP_BASE_API="http://localhost:8888/"`、`VITE_APP_WS_API="ws://localhost:8888/"`、`VITE_PERFORMANCE_REPORT_URL=""`、`VITE_ERROR_REPORT_URL=""`。
- `ViteEnv` 字段（`types/global.d.ts`）：`VITE_PORT`、`VITE_PUBLIC_PATH`、`VITE_ROUTER_HISTORY`、`VITE_CDN`、`VITE_HIDE_HOME`、`VITE_COMPRESSION`、`VITE_APP_BASE_API`、`VITE_APP_WS_API`、`VITE_PERFORMANCE_REPORT_URL`、`VITE_ERROR_REPORT_URL`。新增环境变量需同时更新 `ViteEnv` 与 `wrapperEnv()` 默认值。
- `VITE_PERFORMANCE_REPORT_URL`：性能指标上报地址，默认空（不发起请求）；配置后 `src/utils/performance` 会以 POST 上报 `PerformanceMetrics`（附 `url`、`timestamp`），并按 30 秒最小间隔合并 Observer 多次回调；`src/main.ts` 挂载 `initPerformanceMonitoring()`，其返回的 `dispose` 在 HMR 时释放 Observer / 定时器 / 监听器，采集窗口结束后也会自动断开 Observer。
- `VITE_ERROR_REPORT_URL`：错误统计上报地址，默认空（不发起请求）；配置后 `src/utils/errorHandling/monitor.ts` 的 `ErrorMonitor.flush()` 每 60 秒以 POST 上报按 `type:code` 聚合的统计（附 `url`、`timestamp`），仅上报成功后清理已上报数据，失败保留并按指数退避重试；未配置时不假装上报、开发环境打印后丢弃以免内存增长。
- 别名：`@` → `src`，`@build` → `build`。
- 开发代理（`vite.config.ts`，target 基于 `VITE_APP_BASE_API`）：
  - `/api` → `${VITE_APP_BASE_API}api`，去掉 `/api` 前缀；
  - `/auth/sse` → `${VITE_APP_BASE_API}auth/sse`，去掉 `/auth/sse` 前缀，禁用压缩/缓存并保留 SSE 长连接响应头；
  - `/auth` → `${VITE_APP_BASE_API}auth`，去掉 `/auth` 前缀；
  - `/avatar` → `${VITE_APP_BASE_API}avatar`；
  - `/file` → `${VITE_APP_BASE_API}file`；
  - `/ws` → `VITE_APP_WS_API`，`ws: true`；
  - `/hello` → `https://free.picui.cn`，`secure: false`（仅 `baseUrlHello` 的非绝对地址会命中；图床绝对地址现直接访问，不再走该代理）。
- 运行配置：`public/platform-config.json` 必须存在，`src/config/index.ts` 在挂载前用 axios 请求 `${VITE_PUBLIC_PATH}platform-config.json` 并写入全局 `$config`，随后 `main.ts` 通过 `injectResponsiveStorage(app, config)` 注入 `responsive-storage`；缺失会抛错。平台配置优先修改该 JSON，而不是改代码常量。

## 2. 目录与命名

### 2.1 顶层结构

```text
dream-admin-thin/
├── build/                 # Vite 构建配置（plugins、optimize、utils、compress、cdn、info）
├── doc/                   # 项目文档（含本文件）
├── locales/               # 国际化：zh-CN.yaml、en.yaml
├── mock/                  # fake-server mock，仅 asyncRoutes.ts
├── public/                # 静态资源，含 platform-config.json
├── src/
│   ├── api/               # 接口层
│   ├── assets/            # 静态资源
│   ├── components/        # Re 前缀公共组件
│   ├── config/            # 平台配置读取与缓存
│   ├── directives/        # 自定义指令
│   ├── hooks/             # 组合式逻辑（useCrudTable、useCrudDialog、useDialogForm、useCrudFormDialog、useExceptionDetailDialog、useTableActionHandlers、useBlobExport、useMonitorData、useMonitorStream、useChartTheme、useDictOptions）
│   ├── layout/            # 布局
│   ├── plugins/           # elementPlus、i18n、echarts 等插件
│   ├── router/            # 静态路由与路由守卫
│   ├── store/             # Pinia 模块
│   ├── style/             # 全局样式与 tailwind.css
│   ├── utils/             # 工具与 http 封装
│   ├── views/             # 页面
│   ├── App.vue
│   └── main.ts
├── types/                 # 全局类型声明
├── vitest.config.ts
├── vite.config.ts
└── package.json
```

### 2.2 目录与命名约定

- 接口：`src/api/<domain>/<entity>.ts`。当前实际目录为 `system`、`monitor`、`maint`、`generator`、`tools`（仅 `img.ts`），以及 `tests`（当前为空目录）；`sys-tools` 没有独立 api 目录，页面直接使用 `CRUD`；根级文件为 `login.ts`、`routes.ts`、`utils.ts`。不要假设存在未创建的 api 目录。
- 页面：`src/views/<模块>/<页面>/index.vue`；表单为同级 `form.vue` 或 `form/index.vue`；逻辑抽到 `utils/hook.tsx` 或 `utils/hook.ts`；类型放 `utils/types.ts`；校验规则放 `utils/rule.ts`。当前视图模块包括 `about`、`error`、`login`、`maint`、`monitor`、`sys-tools`、`system`、`welcome`。演示/试验页统一放在 `src/demos/`（`form-validation-demo`、`loading-demo`、`editor`、`code-editor`、`sse.tsx`），不进入 `views` 与动态路由候选集；其路由由 `src/router/modules/utools.ts` 的 `import.meta.env.DEV` 分支注册，生产构建会静态消除该分支。
- 公共组件：`src/components/ReXxx/`，目录内 `index.ts` 与 `src/index.vue|tsx`。**导出方式并不统一**：部分组件使用 `withInstall`（如 ReDialog、RePureTableBar 等），部分直接导出组件对象（如 ReTableActions、ReBatchActions、ReExport、ReFormDialog、ReSearchForm、ReCrudTablePage、ReDatePicker、ReCodeEditor、ReRichEditor、ReSystemMonitorPanel 等）；`ReFormItem` 没有 `index.ts`，必须从 `@/components/ReFormItem/src/index.vue` 引入；`ReError`、`ReGlobalLoading`、`ReLoading`、`ReSkeleton`、`ReSplitPane` 同样无 `index.ts`。`views/editor/components`、`views/components/editor/components`、`views/components/date-picker.vue` 的兼容 re-export 已按目录约定删除，统一使用 `@/components/ReCodeEditor`、`@/components/ReRichEditor`、`@/components/ReDatePicker`。新增组件时遵循所在目录现有导出方式，不要想当然套用 `withInstall`。
- 全局组件（`src/main.ts`）：`IconifyIconOffline`、`IconifyIconOnline`、`FontIcon`、`Auth`、`Perms`。Element Plus 由 `src/plugins/elementPlus.ts` 按模板标签白名单注册（完整清单保留在文件末尾注释，新增 `el-xxx` 标签时需加入白名单）；`IconSelect` 由 `ReIcon/index.ts` 以 `defineAsyncComponent` 异步加载，避免图标大数据进入首屏。`@pureadmin/table`、`@pureadmin/descriptions`、VueTippy、Motion、ECharts 在 `main.ts` 注册。业务组件需显式导入。
- 组合式逻辑：`src/hooks/index.ts` 统一导出 `useCrudTable`、`useCrudDialog`、`useDialogForm`、`useCrudFormDialog`、`useExceptionDetailDialog`、`useTableActionHandlers`、`useBlobExport`、`useMonitorData`、`useMonitorStream`、`useChartTheme`、`useDictOptions`；页面内通用逻辑也可放在 `src/views/<模块>/<页面>/utils/hook.tsx`。
- Store：`src/store/modules/*.ts`，实际 id 为 `pure-app`、`pure-epTheme`、`loading`、`pure-multiTags`、`pure-permission`、`pure-setting`、`sse`、`pure-user`；各模块导出 `useXxxStoreHook()`，底层通过 `src/store/utils.ts` 的 `store` 创建，全局实例在 `src/store/index.ts` 注册。新增模块通常沿用 `pure-xxx` 命名与 `useXxxStoreHook` 导出（现有 `loading`、`sse` 为例外）。
- 路由：`src/router/modules/*.ts` 由 `import.meta.glob(["./modules/**/*.ts", "!./modules/**/remaining.ts"])` 自动收集；`remaining.ts` 不参与菜单；`src/router/enums.ts` 提供 `RouteRank`。
- 指令：`src/directives/` 自动注册 `v-auth`、`v-perms`、`v-copy`、`v-longpress`、`v-optimize`、`v-ripple`。
- 工具：`src/utils/` 含 `http/`（Axios 封装与拦截器）、`errorHandling/`、`auth.ts`、`tree.ts`、`theme.ts`、`message.ts`、`date.ts`（含 `getPickerShortcuts`）、`download.ts`（`downloadBlob`）、`formRules.ts`（`requiredRule`、`lengthRule`）、`tableColumns.tsx`（`createIndexMethod`、`createSelectionColumn`、`createOperationColumn`）、`rsaEncrypt.ts`、`tableHeightOptimizer.ts`、`performance/`（`initPerformanceMonitoring` 返回 `dispose`、`reportPerformanceMetrics`）、`progress/` 等。导出统一走 `src/hooks/useBlobExport.ts` + `downloadBlob`；`src/config/constants.ts` 集中存放表格偏移、防抖、上报间隔等可调常量；`build/constants.ts` 存放构建侧阈值。
- 国际化：`locales/zh-CN.yaml`、`locales/en.yaml`，新增菜单/按钮/提示文案必须同步两份文件。
- 全局类型：`types/*.d.ts`（`global.d.ts`、`router.d.ts`、`global-components.d.ts`、`directives.d.ts`、`index.d.ts`、`shims-tsx.d.ts`、`shims-vue.d.ts`），无需手动 import。
- Mock：仅 `mock/asyncRoutes.ts`，`defineFakeRoute` 返回 `{ success: true, data: [] }`，不要假设存在完整业务 mock 数据。

## 3. 路由、菜单、权限、登录

### 3.1 静态与动态路由

- 静态模块：`home.ts`、`about.ts`、`utools.ts`、`userInfo.ts`、`remaining.ts`；`system`、`monitor`、`maint`、`sys-tools` 等业务菜单由后端动态路由驱动。
- 动态路由开关：`CachingAsyncRoutes` 来自 `public/platform-config.json`（当前为 `true`）。为 `true` 时 `initRouter()` 调用 `Menu.menusBuild()`（`GET /api/menus/build`）；为 `false` 时调用 `getAsyncRoutes()`（`GET /get-async-routes`，mock 返回空数组）。
- 动态组件匹配：`src/router/utils/`（按职责拆分为 `cache.ts`、`sort.ts`、`util.ts`、`filter.ts`、`transform.ts`、`auth.ts`、`bootstrap.ts`，`index.ts` 保持原有导出名）通过 `import.meta.glob("/src/views/**/*.{vue,tsx}")` 按后端 `component`（缺省用 `path`）匹配文件；新增页面路径必须与后端 `component` 或 `path` 一致。`system/job`（岗位管理）与 `system/jobs`（定时任务）是两个不同业务模块，不是重复目录，勿合并。
- 路由 `name` 必须唯一，建议与页面 `defineOptions({ name })` 一致，以支持 keep-alive 与标签页。
- 三级及以上路由会被扁平化为两级；`meta.keepAlive` 仅二级路由生效。
- 新增静态路由写法：使用 `satisfies RouteConfigsTable`，布局组件 `Layout = () => import("@/layout/index.vue")`，标题用 `$t("...")` 并补两份 locale，排序用 `RouteRank`。
- 路由守卫（`src/router/index.ts`）：
  - 白名单 `["/login"]`；
  - `meta.keepAlive` 时调用 `handleAliveRoute`；
  - 有 `multiple-tabs` Cookie 且存在本地用户信息时，`meta.roles` 与用户 `roles` 取交集，无权限跳 `/error/403`；
  - `VITE_HIDE_HOME === "true"` 且访问 `/welcome` 时跳 `/error/404`；
  - 刷新动态路由时，守卫在 `initRouter()` 成功后返回 `{ path: to.fullPath, replace: true }` 重新触发导航（需用 `wholeMenus.length > 0` 防止死循环），**不得破坏该逻辑**。
- 错误页路由实际注册在 `/error/403`、`/error/404`、`/error/500`（`src/router/modules/utools.ts`）。注意：`src/utils/errorHandling` 中 403/404/500 目前跳转的是 `/403`、`/404`、`/500`，生成/修改相关代码时需保持两边路径一致，避免跳转落空。

### 3.2 权限控制

- 页面权限：`meta.roles` 与用户 `roles` 取交集（`isOneOfArray`）。
- 按钮权限：
  - `meta.auths` 配合 `v-auth` 指令、`hasAuth()` 或 `<Auth>`（内部调用 `hasAuth`）；`hasAuth` 支持字符串或数组（数组要求全部包含）；
  - `permissions` 配合 `hasPerms()` 或 `<Perms>`（内部调用 `hasPerms`）；
  - 超级权限标识为 `*:*:*`。
- 新增权限点需同时确认路由 `meta.auths` / `permissions` 数据与按钮指令用法，不要只改前端模板。

### 3.3 登录与登出

- 验证码：`/auth/code` 返回 `{ uuid, img }`；登录页使用 `ReImageVerify`（`useImageVerify` 的 `getCode`）。
- 登录：`/auth/login`，提交 `{ username, password, code, uuid }`；密码由 `useUserStoreHook().loginByUsername()` 使用 `rsaEncrypt.encrypt()` 加密。
- Token：`setToken()` 写入 Cookie `authorized-token`（值为 JSON：`accessToken` 为原始 token 的 Base64、`expires` 为过期时间）并同步 localStorage `user-info`（`userKey`）；`getToken()` 优先读取 Cookie 解密，回退 localStorage。`multiple-tabs` Cookie 用于多标签登录态。
- Cookie 解析失败时 `getToken()` 会移除损坏 Cookie、按 `common.messages.tokenInvalid` 给出一次 warning 提示（`grouping: true`），再降级到 localStorage，避免每次请求重复失败刷屏；文案在 `locales/zh-CN.yaml`、`locales/en.yaml` 同步维护。
- 登录成功后调用 `initRouter()` 再 `router.push(getTopMenu(true).path)`；登出调用 `DELETE /auth/logout` 后清理 token、标签页、权限并 `resetRouter()` 跳转 `/login`。
- 开发环境后端默认 `http://localhost:8888`，登录含图形验证码，不要依赖纯自动化登录验证页面；无后端时用静态检查、单测与构建验证。

## 4. 接口与数据约定

### 4.1 HTTP 封装

- 入口：`src/utils/http/index.ts` 导出单例 `http`；请求方法 `http.request<T>(method, url, param?: AxiosRequestConfig, config?: PureHttpRequestConfig)`，另有 `get/post/put/delete` 便捷方法。
- 默认配置：`baseURL` 为空、超时 `10000ms`、`withCredentials=false`、自定义 `paramsSerializer`（过滤 `undefined/null` 后按对象 key 顺序拼接，不排序；值经 `encodeURIComponent` 编码但保留逗号原样，如 `sort=id,asc`、`deptIds=2,17`）。
- 请求防抖/合并（`PureHttpRequestConfig.debounce`）：默认启用 `enabled: true`、`merge: true`；GET/HEAD/OPTIONS 等待 `500ms`，POST/PUT/DELETE/PATCH 等待 `800ms`；相同 method + url + 参数会合并重复请求。可用 `debounce: { enabled: false }` 关闭。
- 请求拦截：自动附加 `Authorization: Bearer <token>`；白名单为 `/refresh-token`、`/login`、`/auth`、`/auth/*`、`/i/*`（其中 `/auth/*` 通配不包含 `/auth/logout`，登出请求会携带 token）；启动 NProgress；支持 `beforeRequestCallback`。
- 响应拦截：默认返回 `response.data`；支持 `beforeResponseCallback`；业务层拿到的即 `ApiAbstract<T>` 或 `Page<T>` 等响应体（业务数据在 `res.data`），不要按 AxiosResponse 再解包一次。
- 错误处理：拦截器调用 `handleError(error, errorHandlerConfig, context, source)`；默认弹出 `ElMessage`。页面自行 catch 时传 `errorHandlerConfig: { showMessage: false }` 避免重复提示。
  - 401：`removeToken()` 并跳转 `/login?redirect=...`；
  - 403/404/500：跳转 `/403`、`/404`、`/500`（见 3.1 路径说明）；
  - 其他错误按状态码/网络错误映射提示；支持 `reportError` 上报（`errorHandling/monitor.ts`）与自定义 `customHandler`。
- 下载：使用 `responseType: "blob"`；`CRUD.download()` 会拼 `/download` 并通过 `downloadByData` 保存为 `.xls`；接口返回 Blob 需保存文件时使用 `downloadBlob(blob, fileName?)`（`@/utils/download`）或 `useBlobExport`（含成功/失败提示与动态文件名）。

### 4.2 数据结构与分页

- `ApiAbstract<T>`（`src/utils/http/ApiAbstract.ts`）：`status`、`timestamp`、`message`、`data`；`Page<T>`：`content: T[]`、`totalElements?: number`。
- `PageQuery`：`page`（默认 `0`，从 0 开始）、`size`（默认 `10`）、`sort`（默认 `"id,asc"`）、`createTime?: [Date, Date]`。
- 分页页面 UI 的 `currentPage` 从 `1` 开始；请求时转换为 `page = currentPage - 1`；列表取 `res.data.content`，总数取 `res.data.totalElements`。
- URL 前缀：`baseUrlApi`（`/api/`）、`baseUrlAuth`（`/auth/`）、`baseUrlAvatar`（`/avatar/`）、`baseUrlHello`（图床绝对地址 `http(s)://` 原样返回，其余拼 `/hello/`；图床已迁到 `chn.picui.cn`，`/hello` 代理指向的 `free.picui.cn` 已停服，绝对地址再套代理必然 404）。

### 4.3 CRUD 单例与 API 模块

- `src/api/utils.ts` 导出 `CRUD` 与默认分页配置 `pagination`（`total: 0`、`pageSize: 10`、`pageSizes: [10, 20, 50]`、`currentPage: 1`、`background: true`）；`main.ts` 启动时调用 `setHttpClient(http)` 注入实例。
- `CRUD` 方法（默认拼接 `baseUrlApi(url)`，可通过 `options.baseUrl` 覆盖）：
  - `get<T, P>(url, params?, options?)` 返回 `Promise<ApiAbstract<Page<T>>>`；
  - `post<T, P>(url, params?, options?)`、`put<T, P>(url, params?, options?)`、`delete<T, P>(url, params?, options?)` 返回 `Promise<ApiAbstract<T>>`（`T` 为响应数据类型、`P` 为请求参数类型，`params` 为 Axios 请求配置，如 `{ data }`）；`IHttpClient` 的四个方法同样统一为 `<T, P>` = `<响应, 请求>`；
  - `download(url, options?)` 请求 `${url}/download`（`responseType: "blob"`）并经 `downloadBlob` 保存为 `${url 末段}${Date.now()}.xls`。
- API 模块按现有风格导出 `get`、`add`、`del`、`edit`、`download` 及业务专用函数。现有示例：`system/menu.ts` 的 `menusBuild`、`menuTree`；`system/dept.ts` 的 `getDepts`、`getDeptTree`、`getDeptSuperior`；`system/dict.ts` 的 `getAllDepts`、`getDictDetail`；`monitor/log.ts` 的 `get`、`download`、`queryErrorLogDetail`、`delInfo`、`getShowSql`；`maint/database.ts` 的 `formUpload`；`generator/generator.ts` 的 `sync`、`generate`、`getColumns`、`generateConfig`、`pugGenerateConfig`。新增接口先对照同域已有模块的参数与返回值写法。
- 密码/敏感字段在提交前使用 `rsaEncrypt.encrypt()`；表单校验可使用 `@pureadmin/utils` 的 `isPhone`、`isEmail` 或 `@/utils/formRules` 的规则工厂（演示页专用的校验工厂已内聚到 `src/demos/form-validation-demo/formValidator.ts`）。
- 分页查询、删除、导出优先使用 `useCrudTable`，不要重复手写 `loading / pagination / selection / confirm` 样板。

## 5. 页面、组件与复用模式

### 5.1 SFC 基础规范

- 统一 `<script setup lang="ts">`；页面顶部 `defineOptions({ name: "Xxx" })`，`name` 与路由 name 一致。
- 表单组件使用 `withDefaults(defineProps<FormProps>(), { formInline: () => ({ ... }) })`，通过 `useDialogForm(props)` 获取 `ruleFormRef`、`newFormInline`、`getRef`，并保留 `defineExpose({ getRef })`；`getRef()` 返回 `el-form` 实例。`system/role/form.vue` 需要同步 props 时传 `{ syncProps: true }`。
- 复杂逻辑抽到 `utils/hook.tsx`（可用 JSX/TSX 写 `cellRenderer`、弹窗内容）；类型放 `utils/types.ts`；规则放 `utils/rule.ts`。
- 组件与页面导入使用 `@/` 别名；Element Plus 组件全局可用，业务组件需显式导入。

### 5.2 列表页标准组合

- 列表页推荐结构：`ReDeptTree`（可选）或 `ReSearchForm` + `ReTableActions`（非批量工具栏） + `ReBatchActions`（批量操作） + `ReExport`（导出） + `PureTableBar` + `@pureadmin/table` + `ReTableOperation`（行操作）。标准结构也可直接用 `ReCrudTablePage` 页面壳，减少重复模板。
- `ReCrudTablePage`（`@/components/ReCrudTablePage`）：props `title`、`searchFields?`、`searchModel`、`loading`、`columns`、`data`、`pagination`、`tableProps?`、`showSearch?`、`showPagination?`（默认 true）、`showExport?`、`showTableActions?`、`showBatchActions?`、`isExpandAll?`（默认 true）、`showExpand?`（默认 false）、`tableActions?`、`batchActions?`、`rowOperations?`、`selectedCount?`；emits `search`、`reset`、`refresh`、`table-action`、`batch-action`、`row-operation`、`selection-change`、`page-size-change`、`page-current-change`、`current-change`、`fullscreen`、`export`；插槽 `buttons`、`operation`、`actions` 与 `field-${prop}`（自动透传到 `ReSearchForm`），其余插槽自动透传到 `pure-table`；全屏时自动调用表格 `setAdaptive()`。已迁移 `maint/{app,server,database,deploy,history}`、`sys-tools/storage`、`system/{job,jobs,dict,dept,role,menu,user}`、`monitor/{logs/log,online,show-sql,generator}`，其余页面可逐步迁移。
- 批量操作与导出已统一迁移到 `ReBatchActions` / `ReExport`，不要再在 `ReTableActions` 中塞入批量删除或导出按钮；非批量按钮（新增、编辑、复制、上传等）继续放 `ReTableActions`。
- 常用组件接口（均从对应目录导入）：
  - `ReSearchForm`（`@/components/ReSearchForm`）：props `fields: SearchFormField[]`（`label/prop/type: "input"|"select"|"date"|"daterange"|"datetimerange"|"custom"/placeholder/options/clearable/width`）、`model`、`loading?`、`inline?`（默认 true）、`showReset?`（默认 true）；emits `search`、`reset`；插槽 `field-${prop}`、`actions`；日期字段使用 `ReDatePicker`，宽度通过 `:style="{ width }"` 设置（避免动态 Tailwind 类失效）。
  - `ReDatePicker`（`@/components/ReDatePicker`）：props `modelValue`、`createTime?`（兼容旧绑定）、`type?`（默认 `"datetimerange"`，可选 `"date" | "daterange" | "datetimerange"`）、`valueFormat?`（默认 `"YYYY-MM-DD h:m:s"`）、`shortcuts?`（默认最近一周/一月/三月）、`startPlaceholder?`、`endPlaceholder?`、`rangeSeparator?`（默认 `"-"`）、`width?`；emits `update:modelValue`、`update:createTime`；其余 attrs 透传给 `el-date-picker`。`ReSearchForm` 中 `date` 使用单日期，`daterange`/`datetimerange` 保持原日期时间范围行为。
  - `ReTableActions`（`@/components/ReTableActions`）：props `actions: TableAction[]`（`label/type/icon/disabled?(count)/action`）、`selectedCount`、`loading?`；emit `action`。仅用于非批量操作。
  - `ReBatchActions`（`@/components/ReBatchActions`）：props `actions: BatchAction[]`（`label/type/icon/disabled?(selectedCount)/action/confirm?/confirmMessage?(selectedCount)`）、`selectedCount`；emit `batchAction`；`confirm` 为 true 时用 Popconfirm 包裹。
  - `ReExport`（`@/components/ReExport`）：props `loading?`、`formats?`（默认 `[{ label: "Excel", value: "xls" }]`）；emit `export(format)`；当前组件只负责触发事件，实际下载由页面或 `useCrudTable().exportClick` 处理。类型中虽声明 `formatter`、`errorHandlerConfig`，组件模板当前未消费，不要依赖它们。
  - `ReTableOperation`（`@/components/ReTableOperation`）：props `row`、`size?`（默认 `"default"`）、`operations: TableOperation[]`（`label/type/icon/visible?(row)/disabled?(row)/action/confirm?/confirmMessage?(row)`）；emit `operation(action, row)`。
  - `ReDeptTree`（`@/components/ReDeptTree`）：props `treeData`、`treeLoading?`、`visible?`；`v-model:currentRow`、`v-model:deptId`；emit `tree-select`（`{ id, menuIds }`）；expose `onTreeReset`、`testClick`、`treeRef`。
  - `PureTableBar`（`@/components/RePureTableBar`）：props `title`、`tableRef`、`columns`、`isExpandAll?`（默认 true）、`tableKey?`（默认 `"0"`）；插槽 `title`、`buttons`、默认插槽参数 `{ size, dynamicColumns }`；emit `refresh`、`fullscreen`。
- 列表 hook 返回常用字段：`form` 或 `formQuery`、`loading`、`columns`（`TableColumnList`）、`dataList`、`pagination`（`PaginationProps`）、`multipleSelection` 或 `selectedNum`、`onSearch`、`resetForm`、`openDialog`、`handleDelete`、`handleSizeChange`、`handleCurrentChange`、`handleSelectionChange`、`deleteAll`、`exportClick` 等。
- 表格实例操作：`tableRef.value.setAdaptive()`、`tableRef.value.getTableRef().getSelectionRows()`、`clearSelection()`；表格模板绑定 `:data="dataList"`、`@selection-change="handleSelectionChange"`，分页绑定 `v-model:current-page`、`v-model:page-size`、`:total="pagination.total"` 并监听 `@page-size-change`、`@current-change`。

### 5.3 通用 hooks

- `useCrudTable`（`src/hooks/useCrudTable.ts`）：
  - 选项：`url`（CRUD 资源地址）、`createQuery?`（默认 `new PageQuery()`）、`fetcher?`（默认 `CRUD.get(url, { params: formQuery })`）、`deleter?`（默认 `CRUD.delete(url, { data: ids })`）、`buildParams?(formQuery, pagination)`、`onSelectionChange?(rows)`、`immediate?`（默认 `true`）、`confirm?`（`{ content, title?, confirmButtonText?, cancelButtonText? }`；`content` 可传函数按数量生成）、`deleteConfirm?`、`batchConfirm?`（传 `false` 可关闭，默认回退到 `confirm`）、`fetchFailedText?`、`deleteFailedText?`、`batchDeleteFailedText?`、`exportFailedText?`、`deleteSuccessText?`（`string | ((context: { row?, count }) => string)`，默认 `common.success`）。
  - 返回：`formQuery`、`dataList`、`loading`、`pagination`、`multipleSelection`、`onSearch`、`resetForm(formEl?)`、`handleSizeChange`、`handleCurrentChange`、`handleSelectionChange`、`handleDelete(row)`、`deleteAll()`、`exportClick()`。
  - `onSearch` 内置 latest-wins 并发保护：仅最后一次查询的响应可写入 `dataList`/`pagination`/`loading`，过期请求（含失败）一律跳过，避免重复触发查询导致数据叠加；`handleDelete`、`deleteAll`、`exportClick` 均等待接口完成后再提示或刷新。
  - 已用于 19 个列表 hook：`maint/{app,server,database,deploy,history}`、`sys-tools/{storage,cos}`、`system/{user,role,dept,dict,job,jobs,menu}`（`jobs` 下 `utils/hook.tsx` 与 `utils/hookLogs.tsx` 两处）、`monitor/{logs/log,online,show-sql,generator}`；新增标准 CRUD 列表优先使用该 hook。
- `useTableActionHandlers`（`src/hooks/useTableActionHandlers.ts`）：`useTableActionHandlers(handlers)` 返回 `{ handleAction(action, payload?) }`，用于替换页面 `handleTableAction`/`handleBatchAction`/`handleRowOperation` 中的 `switch`；已用于 16 个列表页。
- `useBlobExport`（`src/hooks/useBlobExport.ts`）：`useBlobExport(downloadFn, { fileName?, successText?, failedText? })` 返回 `{ exportClick(fileName?) }`，统一 Blob 下载与提示；已用于自定义导出的 `system/menu`、`monitor/logs/log`、`monitor/generator`，标准 CRUD 页（如 `system/{role,dept}`）统一使用 `useCrudTable().exportClick`。
- `useMonitorData`（`src/hooks/useMonitorData.ts`）：`useMonitorData({ maxPoints?, swapField? })` 返回 `{ monitor, cpuValue, romValue, swapValue, cpuData, romData, xData, push(raw), reset() }`，统一 CPU/内存/Swap 归一化与滚动窗口；已用于 `welcome` 与 `monitor/server`（连接入口统一为 `useMonitorStream`，底层协议保持原状）。
- `useMonitorStream`（`src/hooks/useMonitorStream.ts`）：`useMonitorStream({ mode, url, request?, onData, onOpen?, onError?, syncStoreStatus?, parseMessage? })` 返回 `{ connect(), close(), status }`。`mode: "event-source" | "fetch-stream"` 分别对应原生 `EventSource` GET 与 `useEventSource` fetch 流；**端点、请求参数与消息格式由调用方按原值传入**，hook 只统一生命周期、状态与数据出口，不替换后端协议。`fetch-stream` 模式内部监听 `useSSEStore.sseData` 并按游标轮转取值，`syncStoreStatus` 控制连接状态回写；组件卸载时自动清理。已用于 `welcome`（fetch-stream，POST `/auth/sse/objects`）与 `monitor/server`（event-source，原硬编码地址）。`fetch-stream` 的报文解析在 `src/utils/sse.ts` 的 `processBufferToJson`：先按 `removeChars`（store 默认 `\n`、`\r`、字面量 `"\n\n"`）去噪，再按帧头正则 `"?data:\s*"?` 切分并逐段 `JSON.parse`（后端 `/auth/sse/objects` 实际帧为 `"data: "{"cpu":...}"\n\n"`，帧内无真实换行，故切分必须同时容忍引号与冒号后的空格），解析失败的片段保留原文。
- `useChartTheme`（`src/hooks/useChartTheme.ts`）：`useChartTheme("light" | "default"?)` 返回 `{ isDark, theme }`，统一 ECharts 明暗主题；welcome 图表用 `light`，监控图表用 `default`（默认）。已用于 `@/components/ReCharts` 下的 4 个图表组件（sparkline/圆环比用 `light`，监控 Gauge/折线用 `default`）。
- `useDictOptions`（`src/hooks/useDictOptions.ts`）：`useDictOptions({ onError? })` 返回 `{ details, dictOptions, loading, load(name) }`，统一 `getDictDetail` 加载与 `{label, value}` 映射（兼容 `dictLabel`/`dictValue`）；失败时清空明细并回调 `onError`，提示文案仍由调用方决定。已用于 `system/job` 的字典加载。
- `useCrudDialog`（`src/hooks/useCrudDialog.ts`）：
  - 选项：`title`、`formInline`、`component`、`onSubmit(formInline, formRef?)`（返回 `false` 阻止关闭，抛错时提示 `failedText`）、`width?`（默认 `"40%"`）、`confirmTitle?`、`successText?`、`failedText?`、`hideFooter?`、`formProps?`、`extraButtons?`（`{ label, type?, text?, bg?, size?, onClick({ formInline, formRef }) }`）。
  - 返回：`openDialog`、`formRef`。`onSubmit` 不会自动校验，需在回调中调用 `formRef?.validate()`。
- `useDialogForm`（`src/hooks/useDialogForm.ts`）：
  - 选项：`props`（含 `formInline`）、`options?: { syncProps?: boolean }`（默认 `false`；`true` 时深度监听 `props.formInline` 并同步为 `{ ...newValue }`）。
  - 返回：`ruleFormRef`、`newFormInline`、`getRef`；`defineExpose` 仍需在 SFC 中声明。
  - 已用于 `system`、`maint`、`sys-tools` 下的表单组件及 `ReUploadForm`；`maint/history/index.vue` 只使用 `newFormInline`。
- `useCrudFormDialog`（`src/hooks/useCrudFormDialog.ts`）：
  - 选项：`url`、`component`、`i18nPrefix`、`createFormInline(mode, row?)`、`transformPayload?`、`successText?`、`failedText?`、`title?`、`confirmTitle?`、`extraButtons?`、`width?`、`onSuccess?`、`copyWithoutSubmit?`；第二个参数为默认刷新方法 `onSearch`。
  - 返回：`openDialog(mode, row?)`，支持 `"add" | "edit" | "copy"`；默认按 `i18nPrefix` 拼接 `dialogs.{add,edit,copy}Title`、`dialogs.{add,edit,copy}Confirm`、`messages.{add,edit}Success`，提交前调用 `formRef.validate()`。
  - 已用于 `maint/{app,server,database,deploy}`、`sys-tools/storage`；`app` 的复制模式通过 `copyWithoutSubmit` 跳过提交，`database`/`deploy` 通过 `transformPayload` 保持原请求体，`server`/`database` 的测试连接通过 `extraButtons` 保留。
- `useExceptionDetailDialog`（`src/hooks/useExceptionDetailDialog.tsx`）：
  - 选项：`fetchDetail(row)` 返回含 `data.exception` 的响应、`title?(row)`；返回 `{ open(row) }`，内部用 `addDialog` + `Code` 展示全屏异常详情。
  - 已用于 `monitor/logs/log/hook.tsx`、`system/jobs/utils/hookLogs.tsx`。
- 简单新增/编辑弹窗优先使用 `ReFormDialog`，在页面模板中声明并绑定表单组件 ref；复杂弹窗使用 `useCrudDialog` 或 `ReDialog.addDialog`（上传、详情、带额外按钮/二次确认的复杂场景）。

### 5.4 弹窗组件

- `ReFormDialog`（`@/components/ReFormDialog`）：props `visible`、`title`、`loading?`、`width?`（默认 `"500px"`）、`appendToBody?`（默认 false）、`destroyOnClose?`（默认 false）；emits `update:visible`、`save`、`cancel`；默认插槽放表单组件。编辑表单需随 `formInline` 变化重新初始化时设置 `:destroy-on-close="true"`。当前已用于 `system/dept`、`system/job`、`system/dict`（含详情弹窗）、`system/role` 的新增/编辑弹窗。
- `ReDialog`（`@/components/ReDialog`）：`addDialog(options)`、`closeDialog(options, index, command)`、`updateDialog`、`closeAllDialog`、`dialogStore`；`DialogOptions` 支持 `title`、`props`、`width`、`draggable`、`fullscreen`、`fullscreenIcon`、`closeOnClickModal`、`hideFooter`、`popconfirm`、`sureBtnLoading`、`headerRenderer`、`contentRenderer`、`footerRenderer`、`footerButtons`、`beforeSure`、`beforeCancel`、`open`、`close`、`closeCallBack`、`fullscreenCallBack` 等。`App.vue` 中全局挂载 `<ReDialog />`。
- 弹窗内容用 `contentRenderer: ({ options }) => h(EditForm, { ref: formRef, formInline: options.props.formInline })`；校验通过后调用接口、`message` 提示、关闭并刷新列表；页面自行 catch 时避免重复错误提示。

### 5.5 表单与校验

- 表单结构：`el-form` + `ReCol`（`:value="12" :xs="24" :sm="24"`；`ReCol` 的 `value` 默认 24，attrs 可覆盖 `xs/sm/md/lg/xl`）。
- 校验规则放 `utils/rule.ts`：使用 `FormRules` 与 `@pureadmin/utils` 的 `isPhone`、`isEmail`；i18n 文案放两份 locale（修改后需通过 `node scripts/check-locale-keys.mjs` 的双语 key 一致性检查）。标准必填/长度规则优先使用 `@/utils/formRules` 的 `requiredRule(message, trigger?)`、`lengthRule(min, max, message, trigger?)`；复杂自定义 validator（如 `login/utils/rule.ts`、`system/user/utils/rule.ts` 中的手机号/密码正则）保留原写法。
- 校验项统一复用 `ReFormItem`（`import ReFormItem from "@/components/ReFormItem/src/index.vue"`）：
  - 支持 `prop`、`label`、`rules`、`error`、`validateEvent`、`size`、`required`、`forId`、`showMessage`、`inlineMessage`、`ariaLabel`；支持 `#label` 插槽；
  - 自定义 `#error` 插槽会优先展示 Element Plus 内部校验错误，其次展示外部传入的 `error`；
  - 已迁移的业务表单采用「每个校验项通过 `:rules="formRules.xxx"` 传入规则，`el-form` 不再绑定整表 `:rules`」的写法；`sys-tools/storage/upload.vue` 已改为使用 `ReUploadForm`，未迁移的复杂表单（如 `sys-tools/email/send.vue`、`monitor/generator/preview.vue`）仍使用表单级 `:rules`，新增或改造表单时按实际场景保持风格一致，未校验字段可继续用 `el-form-item`。
- 上传表单：`ReUploadForm`（`@/components/ReUploadForm`）props `formInline`、`uploadUrl: string | ((form) => string)`、`showNameField?`、`nameLabel?`、`namePlaceholder?`、`tip?`；emits `success`；expose `getRef`。内部完成附件校验、`createFormData`、`formUpload`、成功/失败提示与重置，已替换 `maint/database/upload.vue`、`maint/deploy/upload.vue`、`sys-tools/storage/upload.vue`。
- 示例表单：`maint/app`、`maint/server`、`maint/database`、`maint/deploy`、`sys-tools/storage`、`sys-tools/cos`、`sys-tools/email`、`system/job`、`system/dict`、`system/jobs`、`system/menu`、`system/dept`、`system/role`、`system/user`；演示页 `src/demos/form-validation-demo/index.vue`。
- 表单提交：校验通过后调用 API，`message` 提示成功/失败，关闭弹窗并刷新列表；失败时统一提示，避免拦截器与页面重复弹窗（传 `errorHandlerConfig: { showMessage: false }` 或只在一处提示）。

### 5.6 样式、图标与反馈

- 样式：优先 Tailwind CSS v4 工具类；`src/style/tailwind.css` 提供 `flex-c`、`flex-ac`、`flex-bc`、`navbar-bg-hover`，主题色映射 `--el-*` 变量，暗色使用 `dark:`；复杂样式写 scoped SCSS 并遵守 stylelint 的 recess 属性排序。
- 图标：全局 `IconifyIconOffline`、`IconifyIconOnline`、`FontIcon`；如 `ep:home-filled`、`ri:add-circle-line`；离线图标集中在 `src/components/ReIcon/src/offlineIcon.ts`，其中 `~icons` 导入必须带 `?raw`；`IconifyIconOffline` 的 `icon` 支持字符串与组件对象。`IconSelect` 用于图标选择。
- 反馈：`message(text, { type, duration })`（封装 ElMessage）；确认框用 `ElMessageBox.confirm`（`useCrudTable` 内部已统一封装确认）；日期用 dayjs；树用 `@/utils/tree` 的 `handleTree`、`buildHierarchyTree`；常用 `@pureadmin/utils` 的 `cloneDeep`、`isAllEmpty`、`getKeyList`、`hideTextAtIndex`、`storageLocal`、`isUrl`、`openLink` 等。
- 状态标签：`ReStatusTag`（`@/components/ReStatusTag`）props `value`、`options`（`{ label, value, type?, effect?, size? }`）、`preset?`（`"enabled"` 启用/停用；`"duration"` 耗时状态）、`time?`（耗时值）、`threshold?`（耗时阈值，默认 100）、`unit?`（耗时单位，默认 `"ms"`）、`fallbackLabel?`、`type?`（默认 `"info"`）、`effect?`（默认 `"light"`）、`size?`、`disableTransitions?`（默认 true），默认插槽参数为 `{ option }`。
- 错误页：`ReErrorPage`（`@/components/ReErrorPage`）props `svg: Component`、`title`、`message`、`backText?`；emit `back`；保留三段 `v-motion` 动画（delay 80/120/160），已用于 `views/error/{403,404,500}.vue`。
- 入场动画：`fadeUpMotion(delay?)`（`@/utils/motion`，默认 delay 50）生成 `{ initial: { opacity: 0, y: 100 }, enter: { opacity: 1, y: 0, transition: { delay } } }`，用于 `v-motion="fadeUpMotion(80)"`；`fadeUpInitial`、`fadeUpEnter(delay)` 可单独使用。`login/utils/motion.ts` 的 `Motion` 组件与 `welcome`、`ReErrorPage`、`ReSystemMonitorPanel` 均复用该预设，delay 值保持原有节奏。
- 编辑器：`ReCodeEditor`（`@/components/ReCodeEditor`，导出 `Code`，props `code`、`type`，emit `update:code`）与 `ReRichEditor`（`@/components/ReRichEditor`，导出 `EditorUpload`，emit `update:content`）；原 `views/editor/components`、`views/components/editor/components` 的兼容 re-export 已删除，演示页直接引用新路径。
- 监控面板：`ReSystemMonitorPanel`（`@/components/ReSystemMonitorPanel`）props `monitor`、`cpuValue`、`romValue`、`swapValue`、`cpuData`、`romData`、`xData`、`sectionTitles?`；插槽 `stat-cards`；已用于 `welcome` 与 `monitor/server`。
- 图表组件：`@/components/ReCharts` 统一导出 `ReSparkLine`（统计卡片 sparkline）、`ReRoundChart`（圆环比）、`ReMonitorGauge`（CPU/内存/Swap 仪表盘）、`ReMonitorLine`（CPU/内存趋势折线）；两类 line 用途不同，不要混用。路由懒加载演示页直接引入 `@/components/ReCharts/src/*.vue`，旧的 `views/welcome/components/chart` 与 `views/components/echarts` 目录已移除。
- 登录验证码按钮：`views/login/components/VerifyCodeButton.vue`，props `formRef?`、`prop`、`countdown?`，内部复用 `useVerifyCode()`；已替换 `phone.vue`、`regist.vue`、`update.vue` 的重复按钮。
- 登录表单字段：`views/login/components/LoginField.vue`，props `delay?`（默认 50）、`prop?`，内部用 `Motion` 包裹 `el-form-item` 并提供默认插槽；已替换 `phone.vue`、`regist.vue`、`update.vue` 中重复的输入框 + Motion 包装。
- 其他可复用组件：`ReAuth`（prop `value`，内部调用 `hasAuth`）、`RePerms`（prop `value`，内部调用 `hasPerms`）、`ReImageVerify`（`useImageVerify`）、`ReCropperPreview`、`ReFileUpload`、`ReUploadForm`、`ReCountTo`、`ReText`、`ReTypeit`、`ReAnimateSelector`、`ReSegmented`、`ReQrcode`、`ReSplitPane`、`ReSkeleton`、`ReLoading`、`ReGlobalLoading`、`ReError`、`ReErrorPage`、`ReCrudTablePage`、`ReDatePicker`、`ReCodeEditor`、`ReRichEditor`、`ReSystemMonitorPanel`、`ReCharts`。使用前先查看组件目录内 props 与 `index.ts` 导出。

## 6. 代码风格与关键约束

- Prettier（`.prettierrc.js`）：双引号、分号、2 空格、无尾逗号、`arrowParens: "avoid"`、`printWidth: 80`、`endOfLine: "lf"`。
- ESLint（`eslint.config.js`）：`prettier/prettier` 为 error；未使用变量报错但 `_` 开头忽略；TS 强制 `consistent-type-imports`；`no-explicit-any` 全局关闭，但对已清零目录（`src/config`、`scripts`、`build`、`src/utils/performance`、`src/hooks`）启用 error，新增/修改这些目录的代码不得引入 `any`；`no-console` 为 error，仅 `src/utils/http/modules/logger.ts`（日志实现）与 `build/info.ts`（Node 侧终端输出）例外，业务代码统一使用 `Logger.debug/info/warn/error`；`no-non-null-assertion`、`ban-ts-comment` 关闭；Vue 要求 `html-self-closing` 全部自闭合，`multi-word-component-names`、`require-default-prop`、`require-explicit-emits`、`no-v-html` 关闭；`lint:eslint` 带 `--max-warnings 0`。
- Stylelint（`stylelint.config.js`）：standard + html/vue + recess-order + standard-scss；关闭 `selector-class-pattern`、`no-descending-specificity`；允许 `:deep`、`:global`；集成 prettier。
- TypeScript（`tsconfig.json`）：`strict: false`、`strictFunctionTypes: false`、`noImplicitThis: true`、`skipLibCheck: true`、`allowJs: false`、`moduleResolution: "bundler"`；`types` 含 `vitest/globals`、`unplugin-icons/types/vue`。
- Vue Router 5 的 `RouteMeta` 继承 `Record<PropertyKey, unknown>`，访问自定义 meta 或转 `ToRouteType` 可能需 `as unknown as ToRouteType`。
- `@zxcvbn-ts/core` 使用 `new ZxcvbnFactory().check()`，不是直接导出 `zxcvbn`；`@wangeditor/editor-for-vue` 必须保持 `next`。
- 构建配置（`vite.config.ts` / `build/`）：
  - `target: "es2015"`、`sourcemap: false`、`chunkSizeWarningLimit` 取自 `build/constants.ts`（默认 1000 KB，保留体积告警）、`cssCodeSplit: true`、`minify: "terser"`，terser 去除 `console`、`debugger`（`drop_console: true` 已覆盖，无需冗余的 `pure_funcs`）；
  - 分包：`manualChunks` 按包名边界判断（不再用 `"vue"` 子串误匹配）：`vendor`（vue/vue-router/pinia/axios/@vue/_）、`element`（element-plus、@element-plus/icons-vue）、`echarts`（echarts、zrender）、`editor`（@wangeditor/_）、`utils`（@pureadmin/utils、@vueuse/core、dayjs、mitt）；
  - 插件：Tailwind CSS v4、Vue、Vue JSX、Vue I18n（仅扫描 `locales/**`）、codeInspector、buildInfo、removeNoMatch、fake-server（`enableProd: true`，开发和生产均启用）、svgLoader、unplugin-icons、CDN、compression、removeConsole（排除 `src/assets/iconfont/iconfont.js`）、visualizer（`report` 生命周期）；
  - `define` 注入 `__APP_INFO__` 与 `__INTLIFY_PROD_DEVTOOLS__: false`。
- 提交规范：Conventional Commits（`feat/fix/perf/style/docs/test/refactor/build/ci/chore/revert/wip/workflow/types/release`）；lint-staged 对暂存文件执行 prettier、eslint、stylelint；提交前确保类型检查与测试通过。
- CI（`.github/workflows/ci.yml`）：push / PR 到 `dev`、`main`、`master` 时，按 `.nvmrc`（v26.14.0）与 pnpm 11、以 `pnpm install --frozen-lockfile` 安装依赖后依次执行 `typecheck`、ESLint（`--max-warnings 0`，不带 `--fix`）、Stylelint、双语 locale key 一致性检查（`scripts/check-locale-keys.mjs`）、`test:coverage`（`vitest.config.ts` 中覆盖率阈值 statements/branches/functions/lines = 60/50/60/60，低于当前基线，仅防明显退化）、`build`，并在构建前把覆盖率、构建后把前 10 大 Brotli 产物体积上报到 Step Summary（体积暂不设卡点阈值）；与本地 `pnpm lint` 的 `--fix`/`--write` 不同，CI 只做检查不改写文件。`package.json` 中所有依赖已固定为 `^x.y.z`（不再使用 `latest`），且 `pnpm-lock.yaml` 已纳入版本控制（`.gitignore` 不再忽略它），保证 `--frozen-lockfile` 可复现。

## 7. 命令与测试

### 7.1 常用脚本（`package.json`）

| 命令                  | 说明                                                                                                 |
| --------------------- | ---------------------------------------------------------------------------------------------------- |
| `pnpm dev`            | 启动开发服务器，端口 8848，host `0.0.0.0`，自动打开浏览器，`NODE_OPTIONS=--max-old-space-size=4096`  |
| `pnpm serve`          | `pnpm dev` 别名                                                                                      |
| `pnpm build`          | 删除 `dist` 后生产构建，`NODE_OPTIONS=--max-old-space-size=8192`                                     |
| `pnpm build:staging`  | 删除 `dist` 后执行 `vite build --mode staging`                                                       |
| `pnpm report`         | 删除 `dist` 后构建并生成 `report.html`（visualizer）                                                 |
| `pnpm preview`        | 预览构建产物                                                                                         |
| `pnpm preview:build`  | `pnpm build && vite preview`                                                                         |
| `pnpm typecheck`      | `tsc --noEmit && vue-tsc --noEmit --skipLibCheck`                                                    |
| `pnpm lint`           | 依次执行 `lint:eslint`、`lint:prettier`、`lint:stylelint`                                            |
| `pnpm lint:eslint`    | ESLint 检查并自动修复 `{src,mock,build}/**/*.{vue,js,ts,tsx}`，`--max-warnings 0`                    |
| `pnpm lint:prettier`  | Prettier 格式化 `src/**/*.{js,ts,json,tsx,css,scss,vue,html,md}`                                     |
| `pnpm lint:stylelint` | Stylelint 检查并自动修复 `**/*.{html,vue,css,scss}`                                                  |
| `pnpm test`           | `vitest run`                                                                                         |
| `pnpm test:watch`     | `vitest` 监听模式                                                                                    |
| `pnpm test:coverage`  | `vitest run --coverage`                                                                              |
| `pnpm svgo`           | 对仓库 SVG 执行 `svgo -f . -r`                                                                       |
| `pnpm clean:cache`    | 清理 `.eslintcache`、`pnpm-lock.yaml`、`node_modules`，执行 `pnpm store prune` 后重新 `pnpm install` |

### 7.2 测试配置与范围

- `vitest.config.ts`：`environment: "jsdom"`、`globals: true`、别名 `@`；`include` 仅匹配 `src/__tests__/**/*.test.ts`；已加载 `@vitejs/plugin-vue` 与 `@intlify/unplugin-vue-i18n/vite`（`include` 指向 `locales/**`），以便测试引入依赖 i18n 的工具时能解析 YAML。
- 当前 26 个测试文件（93 个用例）位于 `src/__tests__/`：`api/login.test.ts`、`api/utils.test.ts`、`components/statusTag.test.ts`、`hooks/useCrudDialog.test.ts`、`hooks/useCrudTable.test.ts`、`hooks/useCrudFormDialog.test.ts`、`hooks/useDialogForm.test.ts`、`hooks/useTableActionHandlers.test.ts`、`hooks/useBlobExport.test.ts`、`hooks/useMonitorData.test.ts`、`utils/date.test.ts`、`utils/download.test.ts`、`utils/formRules.test.ts`、`utils/tableColumns.test.ts`、`utils/errorHandling.test.ts`、`utils/errorMonitor.test.ts`、`utils/debounce.test.ts`、`utils/motion.test.ts`、`utils/userStatus.test.ts`、`utils/performance.test.ts`、`utils/auth.test.ts`、`hooks/useChartTheme.test.ts`、`hooks/useDictOptions.test.ts`、`hooks/useMonitorStream.test.ts`、`utils/tableHeightOptimizer.test.ts`、`utils/sse.test.ts`。
- 新增测试放 `src/__tests__/` 对应子目录；修改 hooks、组件 props/emits、工具函数时同步补充或更新单测。
- 自动化测试流程由 `.github/workflows/ci.yml` 承担：`pnpm test` 与类型检查、lint、构建在 push / PR 时统一执行，不依赖本地手动触发。

## 8. 命令操作规范（含文档维护标准流程）

### 8.1 日常开发标准流程

1. **确认环境**：使用 pnpm；node 版本满足 `^20.9.0 || >=25.14.0`（`.nvmrc` 为 v26.14.0），pnpm `>=11`；不要使用 npm / yarn。
2. **阅读现状**：先读目标页面/组件/hook/接口与相关类型、locale、测试，确认现有模式；禁止凭经验虚构路径、接口或依赖。
3. **实施修改**：按目录命名规范落位；复用已有组件与 hooks；只改需求相关代码；保持 i18n 两份 locale 同步。
4. **同步文档**：代码变更完成的同时更新 `doc/AI生成代码提示.md` 对应章节（详见第 9 章），文档与代码放在同一次提交。
5. **本地验证**：
   - 类型检查：`pnpm typecheck`；
   - 代码检查：`pnpm lint`（或按改动范围运行 `pnpm lint:eslint` / `pnpm lint:prettier` / `pnpm lint:stylelint`）；
   - 单元测试：`pnpm test`（涉及构建/样式时再执行 `pnpm build` 验证）。
6. **提交**：遵循 Conventional Commits；确认暂存区包含代码、测试与文档更新；lint-staged 通过后提交。

### 8.2 文档维护标准流程

1. **变更识别**：提交代码前，按第 9 章映射表判断本次变更影响哪些文档章节。
2. **逐项核对**：对照实际代码核对文档中的路径、命令、版本、组件 props/emits、hooks 选项、接口路径、字段、权限、环境变量与约束；过时内容直接删除或改写，不保留与代码不符的描述。
3. **文档更新**：只写仓库中真实存在的内容；新增组件/hook/命令/环境变量必须写入文档；删除功能时同步删除对应文档描述。
4. **验证一致性**：
   - 重新运行 `pnpm typecheck`、相关 lint 与测试；
   - 用 `rg` / 编辑器搜索核对文档提到的文件名、组件名、脚本名、接口路径是否仍存在；
   - 检查文档中的命令能否在当前仓库直接执行。
5. **同提交入库**：文档变更与对应代码变更放在同一提交；纯文档修正可使用 `docs:` 类型提交。评审时文档 diff 与代码 diff 一并检查。
6. **更新基准**：每次同步后在文档顶部更新“核对基准”日期（如需要可附当前提交号），确保后续开发者知道文档对应的代码时点。

### 8.3 常用排查命令

- 依赖/缓存异常：`pnpm clean:cache`（会删除 `node_modules` 与 `pnpm-lock.yaml` 并重装，执行前确认是否需要保留 lock 变更）。
- 类型报错定位：`pnpm typecheck`。
- 格式/规范报错：`pnpm lint` 或单独运行对应 lint 脚本。
- 单测失败：`pnpm test -- <测试文件路径>` 或 `pnpm test:watch`。
- 构建验证：`pnpm build`、`pnpm preview`。

## 9. 文档与代码同步更新机制

### 9.1 强制同步触发条件

出现以下任一变更时，**必须**在同一提交中更新 `doc/AI生成代码提示.md` 对应章节，禁止事后补记：

- 新增、删除或修改页面、组件、hook、工具函数、指令、store、路由模块；
- 修改组件 props/emits/slots/expose、hook 选项/返回值、全局组件注册方式；
- 修改接口路径、请求/响应结构、CRUD 行为、分页/错误处理/权限/登录逻辑；
- 修改环境变量、代理配置、构建配置、依赖版本或脚本命令；
- 修改目录结构、命名约定、代码风格规则、测试配置或测试范围；
- 修改 `public/platform-config.json` 中影响路由或运行行为的配置。

### 9.2 变更类型与文档章节映射

| 代码变更类型                                                       | 必须同步更新的文档位置 |
| ------------------------------------------------------------------ | ---------------------- |
| 依赖、Node/pnpm、环境变量、代理、别名、platform-config             | 第 1 章                |
| 目录结构、命名、组件/store/指令/工具/locale/mock 约定              | 第 2 章                |
| 静态/动态路由、meta、权限、登录登出、错误页                        | 第 3 章                |
| HTTP 封装、拦截器、错误处理、ApiAbstract/PageQuery、CRUD、API 模块 | 第 4 章                |
| 页面结构、列表/表单/弹窗模式、组件接口、hooks                      | 第 5 章                |
| Prettier/ESLint/Stylelint/TS/构建/提交规范                         | 第 6 章                |
| `package.json` scripts、测试配置与测试文件                         | 第 7 章                |
| 开发流程、文档维护流程、排查命令                                   | 第 8 章                |
| 同步机制、映射表、检查清单                                         | 第 9、10 章            |

### 9.3 责任与检查

- 代码作者对文档同步负责；评审者需核对文档 diff 是否覆盖代码变更。
- 合并前确认：文档描述的路径/组件/命令/接口均真实存在；文档未保留已删除功能的描述；`pnpm typecheck`、相关 lint 与测试通过。
- 文档与代码冲突时，以当前工作区代码为准修正文档；若发现代码缺陷，单独修复代码并同步更新文档，不要在文档中固化错误行为。

## 10. 生成代码检查清单

1. 只复用现有依赖、组件、hooks 与工具；不新增未使用或重复依赖，优先修改现有文件，不改无关业务代码。
2. 新页面按 `views/<模块>/<页面>/index.vue` + `utils/hook.tsx` + `utils/types.ts` + `utils/rule.ts` 组织；路径与后端动态路由 `component`/`path` 一致；页面 `name` 与路由 `name` 一致。
3. 列表页优先使用 `ReSearchForm` + `ReTableActions`（非批量） + `ReBatchActions`（批量） + `ReExport` + `ReTableOperation` + `PureTableBar`；标准 CRUD 优先使用 `useCrudTable`；简单新增/编辑弹窗优先使用 `ReFormDialog`，复杂弹窗使用 `useCrudDialog` / `ReDialog.addDialog`。
4. 表单校验项使用 `ReFormItem` 并逐项传 `:rules`；弹窗提交前调用 `formRef.validate()`；接口返回按 `ApiAbstract<T>` / `Page<T>` 处理；UI 页码 `1 → 0` 转换；列表取 `res.data.content` 与 `res.data.totalElements`。
5. 静态路由、菜单、按钮权限与两份 locale 同步；权限标识与 `v-auth`/`hasAuth`/`hasPerms`/`<Auth>`/`<Perms>` 用法一致。
6. 遵守 `<script setup lang="ts">`、Re 前缀、Prettier/ESLint/Stylelint 约束；完成后运行 `pnpm typecheck`、相关 lint 与 `pnpm test`，并同步更新 `doc/AI生成代码提示.md` 与 `doc/项目优化建议.md`（如涉及待办项）。
