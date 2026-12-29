<script setup lang="ts">
import { useI18n } from "vue-i18n";
import ReCol from "@/components/ReCol";
import { RoleFormProps } from "../utils/types";
import { useDialogForm } from "@/hooks/useDialogForm";

const { t } = useI18n();
const props = withDefaults(defineProps<RoleFormProps>(), {
  formInline: () => ({
    username: "",
    nickName: "",
    roleOptions: [],
    ids: []
  })
});

const { newFormInline } = useDialogForm(props);
</script>

<template>
  <el-form :model="newFormInline">
    <el-row :gutter="30">
      <re-col>
        <el-form-item
          :label="t('pages.system.user.fields.username')"
          prop="username"
        >
          <el-input v-model="newFormInline.username" disabled />
        </el-form-item>
      </re-col>
      <re-col>
        <el-form-item
          :label="t('pages.system.user.fields.nickName')"
          prop="nickName"
        >
          <el-input v-model="newFormInline.nickName" disabled />
        </el-form-item>
      </re-col>
      <re-col>
        <el-form-item
          :label="t('pages.system.user.fields.roleList')"
          prop="ids"
        >
          <el-select
            v-model="newFormInline.ids"
            :placeholder="t('common.selectPlaceholder')"
            class="w-full"
            clearable
            multiple
          >
            <el-option
              v-for="(item, index) in newFormInline.roleOptions"
              :key="index"
              :value="item.id"
              :label="item.name"
            >
              {{ item.name }}
            </el-option>
          </el-select>
        </el-form-item>
      </re-col>
    </el-row>
  </el-form>
</template>
