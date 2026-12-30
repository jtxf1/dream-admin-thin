<script setup lang="tsx">
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from "vue";
import { useI18n } from "vue-i18n";
import ImgCutter from "vue-img-cutter";
import "vue-img-cutter/vue-img-cutter.css";
import { formatBytes } from "@pureadmin/utils";
import { Logger } from "@/utils/http/modules/logger";

defineOptions({
  name: "ReCropperPreview"
});

const { t } = useI18n();

const props = withDefaults(defineProps<{ imgSrc?: string }>(), {
  imgSrc: ""
});

interface CropperPayload {
  dataURL: string;
  blob: Blob;
  file?: File;
  fileName?: string;
}

/** vue-img-cutter 不同分支返回字段不一致，部分回调只有 dataURL */
interface CropperRawResult {
  dataURL?: string;
  blob?: Blob;
  file?: File;
  fileName?: string;
  filename?: string;
}

interface CropperInstance {
  handleOpen: (img: { name: string; src: string }) => void;
}

const emit = defineEmits<{
  cropper: [payload: CropperPayload];
}>();

/** 裁切框宽度范围；超出会溢出弹窗，过小则无法操作 */
const BOX_MIN_WIDTH = 220;
const BOX_MAX_WIDTH = 360;
const DEFAULT_BOX_WIDTH = 320;

const cutterRef = ref<CropperInstance | null>(null);
const cutterPanelRef = ref<HTMLElement | null>(null);
const boxWidth = ref(DEFAULT_BOX_WIDTH);
const previewSrc = ref(props.imgSrc);
const infos = ref({ width: 0, height: 0, size: 0 });
let observer: ResizeObserver | null = null;
/** 记录已载入底图时的 boxWidth，避免重建后重复 handleOpen */
let openedForWidth = 0;

/** 把任意分支的裁剪结果统一成 Blob，保证调用方拿到的一定是有效文件 */
function toBlob(data: CropperRawResult): Blob | null {
  if (data.blob) return data.blob;
  if (data.file) return data.file;
  if (!data.dataURL) return null;

  try {
    const [meta, base64] = data.dataURL.split(",");
    if (!base64) return null;
    const mime = meta.match(/:(.*?);/)?.[1] ?? "image/png";
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  } catch (error) {
    Logger.error("裁剪结果解析失败:", error);
    return null;
  }
}

function updatePreviewSize(source: Blob | File) {
  const reader = new FileReader();
  reader.onload = e => {
    const src = e.target?.result;
    if (typeof src !== "string") return;
    const img = new Image();
    img.onload = () => {
      infos.value.width = img.naturalWidth;
      infos.value.height = img.naturalHeight;
    };
    img.src = src;
  };
  reader.readAsDataURL(source);
}

/** cutDown 与 onPrintImg 的唯一出口 */
function handleCropperResult(data: CropperRawResult) {
  const blob = toBlob(data);
  if (!blob) {
    Logger.warn("裁剪结果为空，已忽略本次回调");
    return;
  }

  const dataURL = data.dataURL ?? previewSrc.value;
  previewSrc.value = dataURL;
  infos.value.size = blob.size;
  updatePreviewSize(data.file ?? blob);

  emit("cropper", {
    dataURL,
    blob,
    file: data.file,
    fileName: data.fileName ?? data.filename
  });
}

function onImageLoadComplete(img: { width?: number; height?: number }) {
  infos.value.width = Number(img?.width) || 0;
  infos.value.height = Number(img?.height) || 0;
}

function onImageLoadError() {
  Logger.warn("头像底图加载失败，可直接选择本地图片重新裁剪");
}

/** 载入当前头像作为底图；src 为空时不调用，避免库内部加载失败后抛错 */
function openInitialImage() {
  if (!props.imgSrc || !cutterRef.value || openedForWidth === boxWidth.value) {
    return;
  }
  openedForWidth = boxWidth.value;
  cutterRef.value.handleOpen({ name: "avatar.png", src: props.imgSrc });
}

/** 按容器实际宽度计算裁切框尺寸，避免固定 px 溢出弹窗 */
function syncBoxWidth() {
  const width = cutterPanelRef.value?.clientWidth;
  if (!width) return;
  const next = Math.max(
    BOX_MIN_WIDTH,
    Math.min(BOX_MAX_WIDTH, Math.floor(width))
  );
  if (next !== boxWidth.value) boxWidth.value = next;
}

onMounted(async () => {
  await nextTick();
  syncBoxWidth();
  // boxWidth 变化会触发 ImgCutter 重建（其画布尺寸在挂载时按 boxWidth 计算）
  await nextTick();
  openInitialImage();

  if (typeof ResizeObserver !== "undefined" && cutterPanelRef.value) {
    observer = new ResizeObserver(() => syncBoxWidth());
    observer.observe(cutterPanelRef.value);
  }
});

watch(boxWidth, async () => {
  await nextTick();
  openInitialImage();
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div class="cropper-wrapper">
    <div ref="cutterPanelRef" class="cropper-panel">
      <ImgCutter
        :key="boxWidth"
        ref="cutterRef"
        rate="1:1"
        :isModal="false"
        :boxWidth="boxWidth"
        :boxHeight="boxWidth"
        @onImageLoadComplete="onImageLoadComplete"
        @onImageLoadError="onImageLoadError"
        @error="onImageLoadError"
        @cutDown="handleCropperResult"
        @onPrintImg="handleCropperResult"
      />
      <p class="cropper-tip">{{ t("components.cropper.tip") }}</p>
    </div>

    <div class="cropper-panel cropper-preview">
      <div class="cropper-preview-frame">
        <el-image
          v-if="previewSrc"
          class="cropper-preview-img"
          :src="previewSrc"
          :preview-src-list="[previewSrc]"
          preview-teleported
          fit="cover"
        >
          <template #error>
            <div class="cropper-preview-empty">
              {{ t("components.cropper.empty") }}
            </div>
          </template>
        </el-image>
        <div v-else class="cropper-preview-empty">
          {{ t("components.cropper.empty") }}
        </div>
      </div>
      <div class="cropper-info">
        <p>
          {{
            t("components.cropper.imageSize", {
              width: infos.width,
              height: infos.height
            })
          }}
        </p>
        <p>
          {{
            t("components.cropper.fileSize", {
              size: formatBytes(infos.size),
              bytes: infos.size
            })
          }}
        </p>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.cropper-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  width: 100%;
}

.cropper-panel {
  display: flex;
  flex: 1 1 240px;
  flex-direction: column;
  align-items: center;
  min-width: 0;
}

.cropper-tip {
  margin-top: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  text-align: center;
}

.cropper-preview-frame {
  width: 100%;
  max-width: 360px;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  background: var(--el-fill-color-lighter);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
}

.cropper-preview-img {
  width: 100%;
  height: 100%;
}

.cropper-preview-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.cropper-info {
  margin-top: 10px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--el-text-color-regular);
  text-align: center;
}

/* isModal=false 时底栏承载选图与确认裁剪按钮，不能隐藏；仅收敛对齐 */
:deep(.i-dialog-footer) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 12px 0 4px;
}

:deep(.i-dialog-footer .btn-group) {
  float: none;
}
</style>
