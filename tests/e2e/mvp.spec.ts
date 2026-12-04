import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("organizes, edits, and downloads a private emotion card in the browser", async ({ page }) => {
  const apiRequests: string[] = [];
  const externalRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/")) apiRequests.push(request.url());
    if (new URL(request.url()).origin !== "http://127.0.0.1:5173") {
      externalRequests.push(request.url());
    }
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: /本音は真剣に。\s*伝え方は楽しく。/ })).toBeVisible();
  await page.getByLabel("本音", { exact: true }).fill("返信が来ないと不安になる。");
  await page.getByRole("button", { name: "喜怒哀楽に整理する" }).click();
  await expect(page.getByRole("button", { name: "哀", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("その時、私はどんな状態？")).toHaveValue("返信が来ないと不安になる。");

  await page.getByLabel("タイトル").fill("会える日が楽しみ");
  await page.getByLabel("カードの文章").fill("返信がないと不安になる。忙しい時は一言教えてもらえたらうれしい。");
  await page.getByLabel("どんな時？").fill("次に会う日を決める時");
  await expect(page.getByLabel("カードの文章")).toHaveValue(
    "返信がないと不安になる。忙しい時は一言教えてもらえたらうれしい。",
  );

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "カードを画像で保存" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("majilove-sadness.png");
  const path = await download.path();
  expect(path).not.toBeNull();
  const png = await readFile(path!);
  expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect(png.readUInt32BE(16)).toBe(800);
  expect(png.readUInt32BE(20)).toBe(1200);
  await expect(page.getByRole("status").filter({ hasText: "カード画像を作成しました" })).toBeVisible();

  await expect(page.getByRole("button", { name: "回答を送る（未接続）" })).toBeDisabled();
  expect(apiRequests).toEqual([]);
  expect(externalRequests).toEqual([]);

  await page.reload();
  await expect(page.getByLabel("本音", { exact: true })).toHaveValue("");
  await expect(page.getByLabel("タイトル")).toHaveValue("");

  for (const width of [360, 390, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const layout = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth);
  }
});
