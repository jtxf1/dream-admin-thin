<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { genFileId } from "element-plus";
import type {
  UploadFile,
  UploadInstance,
  UploadRawFile,
  UploadUserFile
} from "element-plus";
import type { IFileUploadEmits, IFileUploadProps } from "./types";
import UploadIcon from "~icons/ri/upload-2-line";

defineOptions({
  name: "ReFileUpload"
});

const props = withDefaults(defineProps<IFileUploadProps>(), {
  limit: 1,
  multiple: false,
  width: "200px",
  disabled: false,
  tipType: "info",
  showTip: true,
  drag: true,
  action: "#",
  autoUpload: false,
  iconWidth: 26,
  iconHeight: 26
});

const emit = defineEmits<IFileUploadEmits>();
const { t } = useI18n();
const uploadRef = ref<UploadInstance>();

const fileList = computed<UploadUserFile[]>({
  get: () => props.fileList ?? [],
  set: value => emit("update:fileList", value)
});

function handleExceed(files: File[]) {
  uploadRef.value?.clearFiles();
  const file = files[0] as UploadRawFile | undefined;
  if (!file) return;
  file.uid = genFileId();
  uploadRef.value?.handleStart(file);
  emit("exceed", files, fileList.value);
}

function handleChange(file: UploadFile, files: UploadFile[]) {
  emit("change", file, files);
}

function handleRemove(file: UploadFile, files: UploadFile[]) {
  emit("remove", file, files);
}

function clearFiles() {
  uploadRef.value?.clearFiles();
}

function handleStart(file: UploadRawFile) {
  uploadRef.value?.handleStart(file);
}

function abort() {
  uploadRef.value?.abort();
}

function submit() {
  uploadRef.value?.submit();
}

defineExpose({ clearFiles, handleStart, abort, submit });
</script>

<template>
  <div class="flex w-full items-start gap-2">
    <el-upload
      ref="uploadRef"
      v-model:file-list="fileList"
      :limit="props.limit"
      :on-exceed="handleExceed"
      :auto-upload="props.autoUpload"
      :multiple="props.multiple"
      :accept="props.accept"
      :disabled="props.disabled"
      :drag="props.drag"
      :action="props.action"
      :before-upload="props.beforeUpload"
      :style="{ width: props.width }"
      @change="handleChange"
      @remove="handleRemove"
    >
      <slot>
        <div class="el-upload__text">
          <UploadIcon
            class="m-auto mb-2"
            :style="{
              width: `${props.iconWidth}px`,
              height: `${props.iconHeight}px`
            }"
          />
          {{ props.dropText || t("components.upload.dropTip") }}
        </div>
      </slot>
    </el-upload>
    <el-alert
      v-if="props.showTip && props.tip"
      :title="props.tip"
      :type="props.tipType"
      effect="dark"
      :closable="false"
    />
  </div>
</template>
