import { test, expect } from "@playwright/test";
import JSZip from "jszip";

async function makeEpub(html = "<p>這是一段繁體文字</p>"): Promise<Buffer> {
  const zip = new JSZip();
  zip.file("mimetype", "application/epub+zip");
  zip.file("OEBPS/chapter1.html", html);
  return zip.generateAsync({ type: "nodebuffer" });
}

test("上传 EPUB → 繁转简 → 下载结果，全链路内容正确", async ({ page }) => {
  await page.goto("/");

  await page.locator("#file-upload").setInputFiles({
    name: "測試.epub",
    mimeType: "application/epub+zip",
    buffer: await makeEpub(),
  });

  await page.getByRole("button", { name: /开始转换/ }).click();

  // 转换完成后结果区出现对应文件的下载按钮（文件名同步转简体）
  const downloadBtn = page.getByRole("button", { name: "下载 测试.epub" });
  await expect(downloadBtn).toBeVisible({ timeout: 30_000 });

  const download = await Promise.all([page.waitForEvent("download"), downloadBtn.click()]).then(
    ([d]) => d,
  );

  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const c of stream) chunks.push(Buffer.from(c));
  const out = await JSZip.loadAsync(Buffer.concat(chunks));
  const html = await out.file("OEBPS/chapter1.html")!.async("text");
  expect(html).toContain("这是一段繁体文字");
  expect(html).not.toContain("這是一段繁體文字");
});

test("简转繁 → 选择台湾习惯用语 → 内容与文件名按地区用词转换", async ({ page }) => {
  await page.goto("/");

  // 繁转简无地区菜单，仅简体转繁体带 ⌄
  await expect(page.locator(".direction-caret")).toHaveCount(1);

  await page.getByRole("button", { name: "简体转繁体", exact: true }).click();
  await page.getByLabel("选择简体转繁体的地区与用词").click();
  await page.getByRole("option", { name: "习惯用语" }).click();
  await expect(page.locator('[data-direction="s2t"]')).toContainText("习惯用语");

  // 已处于简体转繁体时，直接点击滑块主体也能开关地区菜单
  await page.locator('[data-direction="s2t"]').click();
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.locator('[data-direction="s2t"]').click();
  await expect(page.getByRole("listbox")).toBeHidden();

  await page.locator("#file-upload").setInputFiles({
    name: "软件鼠标.epub",
    mimeType: "application/epub+zip",
    buffer: await makeEpub("<p>软件、鼠标、网络信息</p>"),
  });
  await page.getByRole("button", { name: /开始转换/ }).click();

  const downloadBtn = page.getByRole("button", { name: "下载 軟體滑鼠.epub" });
  await expect(downloadBtn).toBeVisible({ timeout: 30_000 });

  const download = await Promise.all([page.waitForEvent("download"), downloadBtn.click()]).then(
    ([d]) => d,
  );
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const c of stream) chunks.push(Buffer.from(c));
  const out = await JSZip.loadAsync(Buffer.concat(chunks));
  const html = await out.file("OEBPS/chapter1.html")!.async("text");
  expect(html).toContain("軟體、滑鼠、網路資訊");
});
