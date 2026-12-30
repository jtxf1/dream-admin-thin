import { h, watch, reactive } from "vue";
import type { useI18n } from "vue-i18n";
import { ZxcvbnFactory } from "@zxcvbn-ts/core";
import { getKeyList, isAllEmpty, storageLocal } from "@pureadmin/utils";
import { addDialog } from "@/components/ReDialog";
import { message } from "@/utils/message";
import { userKey, type DataInfo } from "@/utils/auth";
import { useUserStoreHook } from "@/store/modules/user";
import { baseUrlHello } from "@/api/utils";
import * as User from "@/api/system/user";
import * as Img from "@/api/tools/img";
import ReCropperPreview from "@/components/ReCropperPreview";
import { Logger } from "@/utils/http/modules/logger";
import type {
  UserRow,
  PwdFormData,
  CropperResult,
  UploadResult
} from "./hookTypes";

const zxcvbn = new ZxcvbnFactory();

interface IUserActionsDeps {
  t: ReturnType<typeof useI18n>["t"];
  onSearch: () => void;
  multipleSelection: { value: UserRow[] };
  cropperBlob: { value: Blob | undefined };
  pwdForm: PwdFormData;
  curScore: { value: number | undefined };
}

/** 用户页专属能力：头像上传、密码重置、批量重置与密码强度监听 */
export function useUserActions(deps: IUserActionsDeps) {
  const { t, onSearch, multipleSelection, cropperBlob, pwdForm, curScore } =
    deps;

  watch(
    reactive(pwdForm),
    ({ newPwd }: PwdFormData) =>
      (curScore.value = isAllEmpty(newPwd) ? -1 : zxcvbn.check(newPwd).score)
  );

  /** 上传头像 */
  function handleUpload(row: UserRow) {
    // 每次打开都从干净状态开始，避免沿用上一个用户的裁剪结果
    cropperBlob.value = undefined;

    addDialog({
      title: t("pages.system.user.dialogs.uploadAvatarTitle"),
      width: "min(90vw, 720px)",
      draggable: true,
      closeOnClickModal: false,
      sureBtnLoading: true,
      contentRenderer: () =>
        h(ReCropperPreview, {
          // 无头像时不传 /hello/ 这类无效地址，否则裁切组件加载底图会失败
          imgSrc: row.avatarPath ? baseUrlHello(row.avatarPath) : "",
          onCropper: ({ blob }: CropperResult) => (cropperBlob.value = blob)
        }),
      beforeSure: async (done: () => void, { closeLoading }) => {
        const blob = cropperBlob.value;
        if (!blob) {
          message(t("pages.system.user.messages.avatarCropRequired"), {
            type: "warning"
          });
          closeLoading();
          return;
        }

        const ext =
          blob.type === "image/jpeg"
            ? "jpg"
            : blob.type === "image/webp"
              ? "webp"
              : "png";
        const fd = new FormData();
        fd.append("file", blob, `avatar.${ext}`);

        let url: string;
        let key: string;
        try {
          // 串行等待：上传拿到地址后再写回用户信息，避免弹窗提前关闭、列表提前刷新
          const uploadResult = (await Img.uploadPost(fd)) as UploadResult;
          url = uploadResult?.data?.links?.url;
          key = uploadResult?.data?.key;
          if (!url || !key) {
            throw new Error("上传返回值缺少头像地址或 key");
          }
        } catch (error) {
          message(t("pages.system.user.messages.avatarUploadFailed"), {
            type: "error"
          });
          Logger.error("上传头像文件失败:", error);
          closeLoading();
          return;
        }

        try {
          await User.updateAvatarByid({ id: row.id, avatar: url, key });
          // 上传当前登录用户的头像时同步缓存，避免导航栏/个人中心仍显示旧头像
          const curUserInfo = storageLocal().getItem<DataInfo<number>>(userKey);
          if (
            curUserInfo?.user?.id === row.id ||
            curUserInfo?.user?.username === row.username
          ) {
            storageLocal().setItem(userKey, {
              ...curUserInfo,
              avatar: url,
              user: { ...curUserInfo.user, avatarPath: url }
            });
            useUserStoreHook().SET_AVATAR(url);
          }
          message(t("pages.system.user.messages.avatarUploadSuccess"), {
            type: "success"
          });
          cropperBlob.value = undefined;
          done();
          onSearch();
        } catch (error) {
          message(t("pages.system.user.messages.avatarUpdateInfoFailed"), {
            type: "error"
          });
          Logger.error("更新头像信息失败:", error);
          closeLoading();
        }
      }
    });
  }

  /** 重置密码 */
  function handleReset(row: UserRow) {
    addDialog({
      title: t("pages.system.user.dialogs.resetPasswordTitle", {
        name: row.username
      }),
      width: "300px",
      draggable: true,
      closeOnClickModal: false,
      contentRenderer: () => (
        <div class="p-4">
          <p class="text-center mb-4">
            {t("pages.system.user.dialogs.resetPasswordConfirmPrefix")}
            <strong class="text-primary">{row.username}</strong>
            {t("pages.system.user.dialogs.resetPasswordConfirmSuffix")}
          </p>
          <p class="text-sm text-gray-500 text-center">
            {t("pages.system.user.dialogs.resetPasswordTip")}
          </p>
        </div>
      ),
      beforeSure: (done: () => void) => {
        User.resetPwd([row.id])
          .then(() => {
            message(
              t("pages.system.user.messages.resetPasswordSuccess", {
                name: row.username
              }),
              {
                type: "success"
              }
            );
          })
          .catch(error => {
            message(t("pages.system.user.messages.resetPasswordFailed"), {
              type: "error"
            });
            Logger.error("重置密码失败:", error);
          })
          .finally(() => {
            done();
            onSearch();
          });
      }
    });
  }

  /** 批量重置密码 */
  function handleResetBatch() {
    const curSelected = multipleSelection.value;
    if (curSelected.length === 0) {
      message(t("pages.system.user.messages.selectUsersToReset"), {
        type: "warning"
      });
      return;
    }

    addDialog({
      title: t("pages.system.user.dialogs.batchResetPasswordTitle"),
      width: "300px",
      draggable: true,
      closeOnClickModal: false,
      contentRenderer: () => (
        <div class="p-4">
          <p class="text-center mb-4">
            {t("pages.system.user.dialogs.batchResetPasswordConfirmPrefix")}
            <strong class="text-primary">{curSelected.length}</strong>
            {t("pages.system.user.dialogs.batchResetPasswordConfirmSuffix")}
          </p>
          <p class="text-sm text-gray-500 text-center">
            {t("pages.system.user.dialogs.resetPasswordTip")}
          </p>
        </div>
      ),
      beforeSure: (done: () => void) => {
        User.resetPwd(getKeyList(curSelected, "id"))
          .then(() => {
            message(
              t("pages.system.user.messages.batchResetPasswordSuccess", {
                count: curSelected.length
              }),
              {
                type: "success"
              }
            );
          })
          .catch(error => {
            message(t("pages.system.user.messages.batchResetPasswordFailed"), {
              type: "error"
            });
            Logger.error("批量重置密码失败:", error);
          })
          .finally(() => {
            done();
            onSearch();
          });
      }
    });
  }

  return { handleUpload, handleReset, handleResetBatch };
}
