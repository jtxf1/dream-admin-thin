<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { SearchFormProps, SearchFormEmits } from "./types";
import { useRenderIcon } from "@/components/ReIcon/src/hooks";
import Search from "~icons/ep/search";
import Refresh from "~icons/ep/refresh";
import { ReDatePicker } from "@/components/ReDatePicker";

const props = withDefaults(defineProps<SearchFormProps>(), {
  loading: false,
  inline: true,
  showReset: true
});

const emit = defineEmits<SearchFormEmits>();
const { t } = useI18n();

const formRef = ref();

const handleSearch = () => {
  emit("search");
};

const handleReset = () => {
  if (formRef.value) {
    formRef.value.resetFields();
  }
  emit("reset");
};
</script>

<template>
  <el-form
    ref="formRef"
    :inline="inline"
    :model="model"
    class="search-form bg-bg_color w-[99/100] pl-8 pt-3"
  >
    <el-form-item
      v-for="field in fields"
      :key="field.prop"
      :label="field.label"
      :prop="field.prop"
    >
      <slot :name="`field-${field.prop}`" :field="field" :model="model">
        <el-input
          v-if="field.type === 'input'"
          v-model="model[field.prop]"
          :placeholder="field.placeholder"
          :clearable="field.clearable"
          :style="field.width ? { width: field.width } : undefined"
        />
        <el-select
          v-else-if="field.type === 'select'"
          v-model="model[field.prop]"
          :placeholder="field.placeholder"
          :clearable="field.clearable"
          :style="field.width ? { width: field.width } : undefined"
        >
          <el-option
            v-for="option in field.options"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <ReDatePicker
          v-else-if="
            field.type === 'date' ||
            field.type === 'daterange' ||
            field.type === 'datetimerange'
          "
          v-model="model[field.prop]"
          :type="field.type === 'date' ? 'date' : 'datetimerange'"
          :width="field.width"
        />
      </slot>
    </el-form-item>
    <el-form-item>
      <div class="table-button-group">
        <el-button
          type="primary"
          size="default"
          :icon="useRenderIcon(Search)"
          :loading="loading"
          @click="handleSearch"
        >
          {{ t("common.search") }}
        </el-button>
        <el-button
          v-if="props.showReset"
          size="default"
          :icon="useRenderIcon(Refresh)"
          @click="handleReset"
        >
          {{ t("common.reset") }}
        </el-button>
        <slot name="actions" :model="model" />
      </div>
    </el-form-item>
  </el-form>
</template>

<style scoped lang="scss">
/* 使用Tailwind工具类替代原有样式 */

/* .search-form 已通过class="search-form bg-bg_color w-[99/100] pl-8 pt-[12px]"实现 */
</style>
