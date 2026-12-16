import { mkdir } from "node:fs/promises";
await mkdir(".scratch/session-browser/tmp", { recursive: true });
import { chromium } from "@playwright/test";

import assert from "node:assert/strict";

const browser = await chromium.launch({ channel: "chrome", headless: true });

const errors = [];

try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    permissions: ["clipboard-read", "clipboard-write"],
  });

  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto(process.env.APP_URL || "http://127.0.0.1:4173/");

  await page.locator("#royalty-net").filter({ hasText: "€" }).waitFor();

  await page.locator("#lang-en").click();
  await page.waitForFunction(() =>
    document
      .querySelector("#offline-status")
      .textContent.includes("Ready for offline"),
  );

  assert.equal(await page.locator("#year").inputValue(), "2027");

  await page.locator("[name=mode][value=gross]").check();
  await page.locator("#salary").fill("2000");
  await page.locator("#insurance").fill("600");

  assert.equal(await page.locator("#royalty-net").textContent(), "€1,675.09");

  assert.equal(await page.locator("#employee-net").textContent(), "€1,478.90");

  assert.equal(
    await page.locator("#working-hours").textContent(),
    "1,849 hours / year",
  );

  await page.locator(".memory summary").click();
  assert.equal(await page.locator("#save-name").getAttribute("placeholder"), "2000 GROSS");
  await page.locator("#save").click();
  assert.equal(await page.locator("#save-name").inputValue(), "");
  assert.equal(await page.getByRole("button", { name: "Load 2000 GROSS", exact: true }).count(), 1);
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete 2000 GROSS", exact: true }).click();
  await page.locator("[name=mode][value=net]").check();
  assert.equal(await page.locator("#save-name").getAttribute("placeholder"), "2000 NET");
  await page.locator("[name=mode][value=gross]").check();
  await page.locator("#save-name").fill("Offer A");
  await page.locator("#save").click();
  assert.equal(await page.locator("#save-name").inputValue(), "");
  assert.equal(await page.locator("#save-name").inputValue(), "");

  await page.locator("#salary").fill("3000");
  await page.getByRole("button", { name: "Load Offer A", exact: true }).click();
  assert.equal(await page.locator("#salary").inputValue(), "2000");

  await page.reload();
  await page.locator(".memory summary").click();
  await page.getByRole("button", { name: "Load Offer A", exact: true }).click();
  assert.equal(await page.locator("#salary").inputValue(), "2000");

  await page.locator("#breakdown summary").click();
  await page.locator("#copy").click();
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /Before tax\/working hour/,
  );

  await page.locator("#breakdown summary").click();

  await page.locator("#salary").fill("");
  assert.equal(await page.locator("#result-content").isVisible(), false);
  assert.equal(await page.locator("#save").isDisabled(), true);

  await page.locator("#salary").fill("2000");

  await page.screenshot({
    path: ".scratch/session-browser/tmp/mobile.png",
    fullPage: true,
  });

  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
      `Horizontal overflow at ${width}`,
    );
  }

  await page.screenshot({
    path: ".scratch/session-browser/tmp/desktop.png",
    fullPage: true,
  });

  await context.setOffline(true);
  await page.reload();
  await page.locator(".memory summary").click();
  await page.getByRole("button", { name: "Load Offer A", exact: true }).click();
  assert.equal(await page.locator("#royalty-net").textContent(), "€1,675.09");

  page.once("dialog", (d) => d.accept());
  await page
    .getByRole("button", { name: "Delete Offer A", exact: true })
    .click();
  assert.equal(await page.locator("#saved-count").textContent(), "0");

  await page.reload();
  assert.equal(await page.locator("#saved-count").textContent(), "0");

  await context.setOffline(false);

  await page.evaluate(() =>
    localStorage.setItem("salary-shift.calculations.v1", "broken"),
  );

  await page.reload();
  assert.equal(await page.locator("#save").isDisabled(), true);
  assert.equal(await page.locator("#result-content").isVisible(), true);

  assert.equal(
    await page.evaluate(() =>
      localStorage.getItem("salary-shift.calculations.v1"),
    ),
    "broken",
  );

  assert.deepEqual(errors, []);
  console.log(
    "PASS: mobile and desktop layout, BRUTO results, named save/load/delete, reload persistence, copy, validation, offline reload, corrupt-storage protection; no browser errors.",
  );
} finally {
  await browser.close();
}
