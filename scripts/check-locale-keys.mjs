import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/** 从 locales/*.yaml 中提取所有叶子 key 的完整路径 */
function collectKeys(file) {
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  const stack = [];
  const keys = new Set();

  for (const line of lines) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const matched = line.match(/^(\s*)([^\s:#][^:]*):(.*)$/);
    if (!matched) continue;

    const level = matched[1].replace(/\t/g, "  ").length / 2;
    const key = matched[2].trim();
    const rest = matched[3].trim();
    stack.length = level;
    stack.push(key);

    // 只记录带值的叶子节点，缩进节点由后续行补齐
    if (rest && !rest.startsWith("#")) keys.add(stack.join("."));
  }

  return keys;
}

const zh = collectKeys(resolve("locales/zh-CN.yaml"));
const en = collectKeys(resolve("locales/en.yaml"));
const missingInEn = [...zh].filter(key => !en.has(key));
const missingInZh = [...en].filter(key => !zh.has(key));

if (missingInEn.length || missingInZh.length) {
  console.error("双语 locale key 不一致：");
  if (missingInEn.length) {
    console.error(`en.yaml 缺少: ${missingInEn.join(", ")}`);
  }
  if (missingInZh.length) {
    console.error(`zh-CN.yaml 缺少: ${missingInZh.join(", ")}`);
  }
  process.exit(1);
}

console.log(`双语 locale key 一致：${zh.size} 个 key`);
