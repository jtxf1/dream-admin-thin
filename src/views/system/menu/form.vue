<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import ReCol from "@/components/ReCol";
import ReFormItem from "@/components/ReFormItem/src/index.vue";
import { formRules } from "./utils/rule";
import { FormProps } from "./utils/types";
import { transformI18n } from "@/plugins/i18n";
import { IconSelect } from "@/components/ReIcon";
import Segmented from "@/components/ReSegmented";
import ReAnimateSelector from "@/components/ReAnimateSelector";
import {
  useMenuTypeOptions,
  useShowLinkOptions,
  useFixedTagOptions,
  useKeepAliveOptions,
  useHiddenTagOptions,
  useShowParentOptions,
  useFrameLoadingOptions
} from "./utils/enums";

const { t } = useI18n();
const menuTypeOptions = useMenuTypeOptions();
const showLinkOptions = useShowLinkOptions();
const fixedTagOptions = useFixedTagOptions();
const keepAliveOptions = useKeepAliveOptions();
const hiddenTagOptions = useHiddenTagOptions();
const showParentOptions = useShowParentOptions();
const frameLoadingOptions = useFrameLoadingOptions();

const props = withDefaults(defineProps<FormProps>(), {
  formInline: () => ({
    menuType: 0,
    higherMenuOptions: [],
    parentId: 0,
    title: "",
    name: "",
    path: "",
    component: "",
    rank: 99,
    redirect: "",
    icon: "",
    extraIcon: "",
    enterTransition: "",
    leaveTransition: "",
    activePath: "",
    auths: "",
    frameSrc: "",
    frameLoading: true,
    keepAlive: false,
    hiddenTag: false,
    fixedTag: false,
    showLink: true,
    showParent: false
  })
});

const ruleFormRef = ref();
const newFormInline = ref(props.formInline);

function getRef() {
  return ruleFormRef.value;
}

defineExpose({ getRef });
</script>

<template>
  <el-form ref="ruleFormRef" :model="newFormInline" label-width="82px">
    <el-row :gutter="30">
      <re-col>
        <el-form-item :label="t('pages.system.menu.fields.menuType')">
          <Segmented
            v-model="newFormInline.menuType"
            :options="menuTypeOptions"
          />
        </el-form-item>
      </re-col>

      <re-col>
        <el-form-item :label="t('pages.system.menu.fields.parentMenu')">
          <el-cascader
            v-model="newFormInline.parentId"
            class="w-full"
            :options="newFormInline.higherMenuOptions"
            :props="{
              value: 'id',
              label: 'title',
              emitPath: false,
              checkStrictly: true
            }"
            clearable
            filterable
            :placeholder="t('pages.system.menu.placeholders.parentMenu')"
          >
            <template #default="{ node, data }">
              <span>{{ transformI18n(data.title) }}</span>
              <span v-if="!node.isLeaf"> ({{ data.children.length }}) </span>
            </template>
          </el-cascader>
        </el-form-item>
      </re-col>

      <re-col :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.system.menu.fields.menuName')"
          prop="title"
          :rules="formRules.title"
        >
          <el-input
            v-model="newFormInline.title"
            clearable
            :placeholder="t('pages.system.menu.placeholders.menuName')"
          />
        </ReFormItem>
      </re-col>
      <re-col v-if="newFormInline.menuType !== 3" :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.system.menu.fields.routeName')"
          prop="name"
          :rules="formRules.name"
        >
          <el-input
            v-model="newFormInline.name"
            clearable
            :placeholder="t('pages.system.menu.placeholders.routeName')"
          />
        </ReFormItem>
      </re-col>

      <re-col v-if="newFormInline.menuType !== 3" :value="12" :xs="24" :sm="24">
        <ReFormItem
          :label="t('pages.system.menu.fields.routePath')"
          prop="path"
          :rules="formRules.path"
        >
          <el-input
            v-model="newFormInline.path"
            clearable
            :placeholder="t('pages.system.menu.placeholders.routePath')"
          />
        </ReFormItem>
      </re-col>
      <re-col
        v-show="newFormInline.menuType === 0"
        :value="12"
        :xs="24"
        :sm="24"
      >
        <el-form-item :label="t('pages.system.menu.fields.componentPath')">
          <el-input
            v-model="newFormInline.component"
            clearable
            :placeholder="t('pages.system.menu.placeholders.componentPath')"
          />
        </el-form-item>
      </re-col>

      <re-col :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('pages.system.menu.fields.menuSort')">
          <el-input-number
            v-model="newFormInline.rank"
            class="w-full!"
            :min="1"
            :max="9999"
            controls-position="right"
          />
        </el-form-item>
      </re-col>
      <re-col
        v-show="newFormInline.menuType === 0"
        :value="12"
        :xs="24"
        :sm="24"
      >
        <el-form-item :label="t('pages.system.menu.fields.redirect')">
          <el-input
            v-model="newFormInline.redirect"
            clearable
            :placeholder="t('pages.system.menu.placeholders.redirect')"
          />
        </el-form-item>
      </re-col>

      <re-col
        v-show="newFormInline.menuType !== 3"
        :value="12"
        :xs="24"
        :sm="24"
      >
        <el-form-item :label="t('pages.system.menu.fields.menuIcon')">
          <IconSelect v-model="newFormInline.icon" class="w-full" />
        </el-form-item>
      </re-col>
      <re-col
        v-show="newFormInline.menuType !== 3"
        :value="12"
        :xs="24"
        :sm="24"
      >
        <el-form-item :label="t('pages.system.menu.fields.extraIcon')">
          <el-input
            v-model="newFormInline.extraIcon"
            clearable
            :placeholder="t('pages.system.menu.placeholders.extraIcon')"
          />
        </el-form-item>
      </re-col>

      <re-col v-show="newFormInline.menuType < 2" :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('pages.system.menu.fields.enterTransition')">
          <ReAnimateSelector
            v-model="newFormInline.enterTransition"
            :placeholder="t('pages.system.menu.placeholders.enterTransition')"
          />
        </el-form-item>
      </re-col>
      <re-col v-show="newFormInline.menuType < 2" :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('pages.system.menu.fields.leaveTransition')">
          <ReAnimateSelector
            v-model="newFormInline.leaveTransition"
            :placeholder="t('pages.system.menu.placeholders.leaveTransition')"
          />
        </el-form-item>
      </re-col>

      <re-col
        v-show="newFormInline.menuType === 0"
        :value="12"
        :xs="24"
        :sm="24"
      >
        <el-form-item :label="t('pages.system.menu.fields.activeMenu')">
          <el-input
            v-model="newFormInline.activePath"
            clearable
            :placeholder="t('pages.system.menu.placeholders.activeMenu')"
          />
        </el-form-item>
      </re-col>
      <re-col :value="12" :xs="24" :sm="24">
        <!-- 按钮级别权限设置 -->
        <el-form-item :label="t('pages.system.menu.fields.auths')" prop="auths">
          <el-input
            v-model="newFormInline.auths"
            clearable
            :placeholder="t('pages.system.menu.placeholders.auths')"
          />
        </el-form-item>
      </re-col>

      <re-col
        v-show="newFormInline.menuType === 1"
        :value="12"
        :xs="24"
        :sm="24"
      >
        <!-- iframe -->
        <el-form-item :label="t('pages.system.menu.fields.frameSrc')">
          <el-input
            v-model="newFormInline.frameSrc"
            clearable
            :placeholder="t('pages.system.menu.placeholders.frameSrc')"
          />
        </el-form-item>
      </re-col>
      <re-col v-if="newFormInline.menuType === 1" :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('pages.system.menu.fields.frameLoading')">
          <Segmented
            :modelValue="newFormInline.frameLoading ? 0 : 1"
            :options="frameLoadingOptions"
            @change="
              ({ option: { value } }) => {
                newFormInline.frameLoading = value;
              }
            "
          />
        </el-form-item>
      </re-col>

      <re-col
        v-show="newFormInline.menuType !== 3"
        :value="12"
        :xs="24"
        :sm="24"
      >
        <el-form-item :label="t('pages.system.menu.fields.showMenu')">
          <Segmented
            :modelValue="newFormInline.showLink ? 0 : 1"
            :options="showLinkOptions"
            @change="
              ({ option: { value } }) => {
                newFormInline.showLink = value;
              }
            "
          />
        </el-form-item>
      </re-col>
      <re-col
        v-show="newFormInline.menuType !== 3"
        :value="12"
        :xs="24"
        :sm="24"
      >
        <el-form-item :label="t('pages.system.menu.fields.showParent')">
          <Segmented
            :modelValue="newFormInline.showParent ? 0 : 1"
            :options="showParentOptions"
            @change="
              ({ option: { value } }) => {
                newFormInline.showParent = value;
              }
            "
          />
        </el-form-item>
      </re-col>

      <re-col v-show="newFormInline.menuType < 2" :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('pages.system.menu.fields.keepAlive')">
          <Segmented
            :modelValue="newFormInline.keepAlive ? 0 : 1"
            :options="keepAliveOptions"
            @change="
              ({ option: { value } }) => {
                newFormInline.keepAlive = value;
              }
            "
          />
        </el-form-item>
      </re-col>

      <re-col v-show="newFormInline.menuType < 2" :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('pages.system.menu.fields.hiddenTag')">
          <Segmented
            :modelValue="newFormInline.hiddenTag ? 1 : 0"
            :options="hiddenTagOptions"
            @change="
              ({ option: { value } }) => {
                newFormInline.hiddenTag = value;
              }
            "
          />
        </el-form-item>
      </re-col>
      <re-col v-show="newFormInline.menuType < 2" :value="12" :xs="24" :sm="24">
        <el-form-item :label="t('pages.system.menu.fields.fixedTag')">
          <Segmented
            :modelValue="newFormInline.fixedTag ? 0 : 1"
            :options="fixedTagOptions"
            @change="
              ({ option: { value } }) => {
                newFormInline.fixedTag = value;
              }
            "
          />
        </el-form-item>
      </re-col>
    </el-row>
  </el-form>
</template>
