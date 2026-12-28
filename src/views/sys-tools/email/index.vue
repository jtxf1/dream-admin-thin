<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { useEmail } from "./utils/hook";
import Form from "./form.vue";
import Send from "./send.vue";

import Setting from "~icons/ep/setting";
import Mail from "~icons/ri/mail-send-line";
import Fill from "~icons/ri/information-fill";

defineOptions({
  // 定义组件的名称
  name: "Email"
});
const { t } = useI18n();
const { formData, loading } = useEmail();
</script>

<template>
  <div class="main">
    <el-tabs type="border-card" class="demo-tabs">
      <el-tab-pane>
        <template #label>
          <span class="custom-tabs-label">
            <span>
              <el-icon> <IconifyIconOffline :icon="Setting" /> </el-icon
              >{{ t("pages.sysTools.email.tabs.config") }}</span
            >
          </span>
        </template>
        <Form v-if="!loading" :formInline="formData" />
      </el-tab-pane>
      <el-tab-pane>
        <template #label>
          <span class="custom-tabs-label">
            <span>
              <el-icon> <IconifyIconOffline :icon="Mail" /> </el-icon
              >{{ t("pages.sysTools.email.tabs.send") }}</span
            >
          </span>
        </template>
        <Send :formInline="formData" />
      </el-tab-pane>
      <el-tab-pane>
        <template #label>
          <span class="custom-tabs-label">
            <span>
              <el-icon> <IconifyIconOffline :icon="Fill" /> </el-icon
              >{{ t("pages.sysTools.email.tabs.usage") }}</span
            >
          </span>
        </template>
        <el-space direction="vertical">
          <el-card class="box-card" style="width: 50ch">
            <template #header>
              <div class="card-header">
                <span>
                  <el-icon> <IconifyIconOffline :icon="Fill" /> </el-icon
                  >{{ t("pages.sysTools.email.tabs.usage") }}</span
                >
              </div>
            </template>
            <div class="text item">
              {{ t("pages.sysTools.email.usage.smtpHost") }} <br />{{
                t("pages.sysTools.email.usage.smtpPort")
              }}
              <br />{{ t("pages.sysTools.email.usage.sender") }} <br />{{
                t("pages.sysTools.email.usage.username")
              }}
              <br />{{ t("pages.sysTools.email.usage.password") }} <br />{{
                t("pages.sysTools.email.usage.ssl")
              }}
            </div>
          </el-card>
          <el-card class="box-card" style="width: 50ch">
            <template #header>
              <div class="card-header">
                <span>{{ t("pages.sysTools.email.usage.moreHelp") }}</span>
              </div>
            </template>
            <div class="text item">
              {{ t("pages.sysTools.email.usage.helpDoc")
              }}<el-link
                type="primary"
                href="http://hutool.mydoc.io/#text_319499"
                target="_blank"
                >{{ t("pages.sysTools.email.usage.hutool") }}</el-link
              >
            </div>
          </el-card>
        </el-space>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<style lang="scss" scoped>
.demo-tabs > .el-tabs__content {
  padding: 32px;
  font-size: 32px;
  font-weight: 600;
  color: #6b778c;
}

.demo-tabs .custom-tabs-label .el-icon {
  vertical-align: middle;
}

.demo-tabs .custom-tabs-label span {
  margin-left: 4px;
  vertical-align: middle;
}
</style>
