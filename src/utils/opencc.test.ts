import { describe, it, expect } from "vitest";
import { convertText, convertFilename } from "./opencc";
import type { ConversionDirection } from "@/types";

describe("convertText", () => {
  it("繁转简 (t2s)", () => {
    expect(convertText("說明", "t2s")).toBe("说明");
  });

  it("简转繁通用 (s2t)", () => {
    expect(convertText("说明", "s2t")).toBe("說明");
  });

  it("简转繁台湾 (s2tw) 与香港 (s2hk) 字形差异", () => {
    expect(convertText("里面", "s2tw")).toBe("裡面");
    expect(convertText("里面", "s2hk")).toBe("裏面");
    expect(convertText("里面", "s2t")).toBe("裏面");
  });

  it("简转繁台湾习惯用语 (s2twp) 用词差异", () => {
    expect(convertText("软件、鼠标、网络信息", "s2t")).toBe("軟件、鼠標、網絡信息");
    expect(convertText("软件、鼠标、网络信息", "s2twp")).toBe("軟體、滑鼠、網路資訊");
  });

  it("未知方向原样返回", () => {
    expect(convertText("hello", "unknown" as ConversionDirection)).toBe("hello");
  });

  it("默认方向为 t2s", () => {
    expect(convertText("說明")).toBe("说明");
  });
});

describe("convertFilename", () => {
  it("转换文件名并保留 .epub 扩展名", () => {
    expect(convertFilename("說明.epub", "t2s")).toBe("说明.epub");
  });

  it("无扩展名时追加 .epub", () => {
    expect(convertFilename("book", "t2s")).toBe("book.epub");
  });

  it("简转繁文件名", () => {
    expect(convertFilename("说明.epub", "s2t")).toBe("說明.epub");
  });

  it("简转繁台湾习惯用语文件名", () => {
    expect(convertFilename("软件鼠标.epub", "s2twp")).toBe("軟體滑鼠.epub");
  });
});
