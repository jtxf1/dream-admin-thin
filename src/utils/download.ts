/**
 * 将 Blob 保存为文件
 * @param blob 文件内容
 * @param fileName 文件名，不传时由浏览器决定
 */
export function downloadBlob(blob: Blob, fileName?: string): void {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.style.display = "none";
  if (fileName) {
    a.download = fileName;
  }
  document.body.appendChild(a);
  a.click();
  a.parentNode?.removeChild(a);
  window.URL.revokeObjectURL(url);
}
