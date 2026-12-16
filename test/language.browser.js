import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
await mkdir(".scratch/session-language/tmp", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(process.env.APP_URL || "http://127.0.0.1:4173/");
  await page.waitForFunction(() =>
    document
      .querySelector("#offline-status")
      .textContent.includes("Gatavs darbam"),
  );
  assert.equal(await page.locator("html").getAttribute("lang"), "lv");
  assert.equal(await page.locator("#input-title").textContent(), "Tava alga");
  assert.equal(await page.locator("#insurance").inputValue(), "500");
  await page.locator("[name=mode][value=gross]").check();
  await page.locator("#salary").fill("10000");
  assert.equal(await page.locator("#error").isVisible(), false);
  assert.match(
    await page.locator("#employee-net").textContent(),
    /6813,10|6\s813,10/,
  );
  assert.equal(await page.locator("#high-income-note").isVisible(), true);
  const original = await page.locator("#royalty-net").textContent();
  await page.locator("#salary").fill("11000");
  assert.notEqual(await page.locator("#royalty-net").textContent(), original);
  await page.locator("#salary").fill("10000");
  for (const mode of ["gross", "net"]) {
    await page.locator(`[name=mode][value=${mode}]`).check();
    await page.locator("#year").selectOption("2026");
    const previous = await page.locator("#royalty-net").textContent();
    await page.locator("#year").selectOption("2027");
    assert.equal(
      (await page.locator("#royalty-net").textContent()) === previous,
      mode === "gross",
    );
    const income = await page.locator("#royalty-net").textContent();
    const rate = await page.locator("#hourly-gross").textContent();
    await page.locator("#vacation").fill("30");
    assert.equal(await page.locator("#royalty-net").textContent(), income);
    assert.notEqual(await page.locator("#hourly-gross").textContent(), rate);
    await page.locator("#vacation").fill("20");
  }
  await page.locator("[name=mode][value=gross]").check();
  await page.locator("#breakdown summary").click();
  assert.match(
    await page.locator("#report").inputValue(),
    /DARBA DEVĒJA IZMAKSAS/,
  );
  await page.locator("#copy").click();
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /1336,23/,
  );
  await page.locator("#breakdown summary").click();
  await page.locator(".memory summary").click();
  await page.locator("#save-name").fill("Piedāvājums");
  await page.locator("#save").click();
  await page.locator("#lang-en").click();
  assert.equal(await page.locator("#input-title").textContent(), "Your salary");
  assert.doesNotMatch(
    await page.locator("body").textContent(),
    /autoratlīdz|\bNETO\b|\bBRUTO\b/,
  );
  assert.doesNotMatch(
    await page.locator("#report").inputValue(),
    /AUTORATLIDZIBA|\bNETO\b|\bBRUTO\b/,
  );
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
  assert.equal(await page.locator("#salary").inputValue(), "10000");
  assert.equal(await page.locator("#insurance").inputValue(), "500");
  assert.equal(
    await page
      .getByRole("button", { name: "Load Piedāvājums", exact: true })
      .isVisible(),
    true,
  );
  assert.match(await page.locator("#report").inputValue(), /EMPLOYER COST/);
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("lang"), "en");
  await page.locator(".memory summary").click();
  await page
    .getByRole("button", { name: "Load Piedāvājums", exact: true })
    .click();
  assert.equal(await page.locator("#salary").inputValue(), "10000");
  await page.locator("#lang-lv").click();
  assert.equal(
    await page
      .getByRole("button", { name: "Ielādēt Piedāvājums", exact: true })
      .isVisible(),
    true,
  );
  await page.locator(".memory summary").click();
  for (const language of ["lv", "en"]) {
    await page.locator(`#lang-${language}`).click();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
        `${language} overflow at ${width}`,
      );
    }
  }
  await page.locator("#lang-lv").click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: ".scratch/session-language/tmp/latvian.png",
    fullPage: true,
  });
  await page.locator("#salary").fill("");
  assert.match(await page.locator("#error").textContent(), /Ievadi algu/);
  await page.locator("#lang-en").click();
  assert.match(
    await page.locator("#error").textContent(),
    /Enter a positive salary/,
  );
  await page.locator("#salary").fill("10000");
  await page.locator("#lang-lv").click();
  await context.setOffline(true);
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("lang"), "lv");
  await page.locator(".memory summary").click();
  await page
    .getByRole("button", { name: "Ielādēt Piedāvājums", exact: true })
    .click();
  assert.equal(await page.locator("#salary").inputValue(), "10000");
  assert.equal(await page.locator("#error").isVisible(), false);
  await page.locator("#lang-en").click();
  assert.match(await page.locator("#report").inputValue(), /EMPLOYER COST/);
  assert.deepEqual(errors, []);
  console.log(
    "PASS: Latvian default, insurance 500, EUR 10,000 BRUTO live updates, both reports and copy, language persistence, saved inputs preserved, mobile layouts, localized errors, offline language switch.",
  );
} finally {
  await browser.close();
}
