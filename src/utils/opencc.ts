import { Converter } from "opencc-js";
import type { ConversionDirection } from "@/types";

/** 模式 → opencc-js 预设。简体只有一种规范，地区差异只在简转繁的目标端。 */
const PRESETS: Record<
  ConversionDirection,
  { from: "t" | "cn"; to: "cn" | "t" | "tw" | "hk" | "twp" }
> = {
  t2s: { from: "t", to: "cn" },
  s2t: { from: "cn", to: "t" },
  s2tw: { from: "cn", to: "tw" },
  s2hk: { from: "cn", to: "hk" },
  s2twp: { from: "cn", to: "twp" },
};

// 按需创建并缓存转换器，避免首屏一次构建 5 份词典 Trie
const converters = new Map<ConversionDirection, ReturnType<typeof Converter>>();
const getConverter = (direction: ConversionDirection): ReturnType<typeof Converter> => {
  let converter = converters.get(direction);
  if (!converter) {
    converter = Converter(PRESETS[direction]);
    converters.set(direction, converter);
  }
  return converter;
};

/**
 * 转换文本内容
 * 不静默吞错：转换失败直接抛出，由上层（worker / EPUB 打包）捕获并提示用户，
 * 避免产生「看似成功但内容未转换」的静默错误输出。
 */
export const convertText = (text: string, direction: ConversionDirection = "t2s"): string => {
  if (!text || typeof text !== "string") return text;
  if (!Object.hasOwn(PRESETS, direction)) return text; // 未知方向原样返回
  return getConverter(direction)(text);
};

/** 转换文件名（保留 .epub 扩展名） */
export const convertFilename = (
  filename: string,
  direction: ConversionDirection = "t2s",
): string => {
  if (!filename) return filename;
  const nameWithoutExt = filename.replace(/\.epub$/i, "");
  return `${convertText(nameWithoutExt, direction)}.epub`;
};
