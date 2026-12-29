<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useWindowSize } from "@vueuse/core";
import { useColumns } from "./columns";

export interface schemaItem {
  field: string;
  label: string;
}

defineOptions({
  name: "About"
});

const { t } = useI18n();
const { width: viewportWidth } = useWindowSize();

/** 描述列表列数随视口收缩，避免窄屏下固定 4~6 列把标签挤到换行或溢出 */
const descriptionColumn = computed(() =>
  viewportWidth.value < 768 ? 1 : viewportWidth.value < 1200 ? 2 : 4
);
const depsColumn = computed(() =>
  viewportWidth.value < 768
    ? 1
    : viewportWidth.value < 1200
      ? 2
      : viewportWidth.value < 1600
        ? 4
        : 6
);
const devDepsColumn = computed(() =>
  viewportWidth.value < 768
    ? 1
    : viewportWidth.value < 1200
      ? 2
      : viewportWidth.value < 1600
        ? 3
        : 5
);

const { pkg } = __APP_INFO__;
const { dependencies, devDependencies } = pkg;

const schema: schemaItem[] = [];
const devSchema: schemaItem[] = [];

const { columns } = useColumns();

const words = [
  "@pureadmin/descriptions",
  "@pureadmin/table",
  "@pureadmin/utils",
  "@vueuse/core",
  "axios",
  "dayjs",
  "echarts",
  "vue",
  "element-plus",
  "pinia",
  "vue-i18n",
  "vue-router",
  "@iconify/vue",
  "@vitejs/plugin-vue",
  "@vitejs/plugin-vue-jsx",
  "eslint",
  "prettier",
  "sass",
  "stylelint",
  "tailwindcss",
  "typescript",
  "vite",
  "vue-tsc"
];

const getMainLabel = computed(
  () => (label: string) => words.find(w => w === label) && "main-label"
);

Object.keys(dependencies).forEach(key => {
  schema.push({ field: dependencies[key], label: key });
});

Object.keys(devDependencies).forEach(key => {
  devSchema.push({ field: devDependencies[key], label: key });
});
</script>

<template>
  <div>
    <el-card class="m-4 box-card" shadow="never">
      <span>{{ t("pages.about.description") }}</span>
    </el-card>

    <el-card class="m-4 box-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span class="font-medium">{{ t("pages.about.platformInfo") }}</span>
        </div>
      </template>
      <PureDescriptions border :columns="columns" :column="descriptionColumn" />
    </el-card>

    <el-card class="m-4 box-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span class="font-medium">
            {{ t("pages.about.productionDeps") }}
          </span>
        </div>
      </template>
      <el-descriptions border size="small" :column="depsColumn">
        <el-descriptions-item
          v-for="(item, index) in schema"
          :key="index"
          :label="item.label"
          :label-class-name="getMainLabel(item.label)"
          class-name="pure-version"
          label-align="right"
        >
          <a
            :href="'https://www.npmjs.com/package/' + item.label"
            target="_blank"
          >
            <span
              :class="getMainLabel(item.label)"
              style="color: var(--el-color-primary)"
            >
              {{ item.field }}
            </span>
          </a>
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card class="m-4 box-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span class="font-medium">{{ t("pages.about.devDeps") }}</span>
        </div>
      </template>
      <el-descriptions border size="small" :column="devDepsColumn">
        <el-descriptions-item
          v-for="(item, index) in devSchema"
          :key="index"
          :label="item.label"
          :label-class-name="getMainLabel(item.label)"
          class-name="pure-version"
          label-align="right"
        >
          <a
            :href="'https://www.npmjs.com/package/' + item.label"
            target="_blank"
          >
            <span
              :class="getMainLabel(item.label)"
              style="color: var(--el-color-primary)"
            >
              {{ item.field }}
            </span>
          </a>
        </el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
:deep(.main-label) {
  font-size: 16px !important;
  color: var(--el-color-danger) !important;
}

:deep(.pure-version) {
  font-size: 14px !important;
  font-weight: 600 !important;
  opacity: 0.6;

  &:hover {
    opacity: 1;
  }
}

.main-content {
  margin: 0 !important;
}
</style>
