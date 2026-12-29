import dayjs from "dayjs";

/** 日期时间格式 */
export const DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm:ss";

/** 时间格式 */
export const TIME_FORMAT = "HH:mm:ss";

/**
 * 格式化日期时间
 * @param value 日期值，为空时返回空字符串
 * @param format 目标格式，默认 YYYY-MM-DD HH:mm:ss
 * @returns 格式化后的字符串
 */
export function formatDateTime(
  value?: string | number | Date | null,
  format: string = DATE_TIME_FORMAT
): string {
  if (value === undefined || value === null || value === "") {
    return "";
  }
  return dayjs(value).format(format);
}

/**
 * 格式化时间（默认 HH:mm:ss）
 * @param value 日期值，为空时返回空字符串
 * @param format 目标格式
 * @returns 格式化后的字符串
 */
export function formatTime(
  value?: string | number | Date | null,
  format: string = TIME_FORMAT
): string {
  return formatDateTime(value, format);
}
