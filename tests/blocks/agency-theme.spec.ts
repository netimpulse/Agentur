import { test, expect } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";
import { QA, withTheme } from "../fixtures";

const SHOT_DIR = "qa-screenshots";

function shot(name: string, project: string) {
  if (!fs.existsSync(SHOT_DIR)) fs.mkdirSync(SHOT_DIR, { recursive: true });
  return path.join(SHOT_DIR, `${project}-${name}.png`);
}

test.describe("Kontur Agentur-Theme", () => {
  test("Landing Page: alle Agentur-Bände rendern", async ({ page }, testInfo) => {
    await page.goto(withTheme(QA.paths.home), { waitUntil: "networkidle" });

    // Hero
    const hero = page.locator(".block-hero");
    await expect(hero).toBeVisible();
    await expect(hero.locator("h1")).toBeVisible();

    // Keine rohen Translation-Keys sichtbar
    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toContain("t:defaults");
    expect(bodyText).not.toContain("Translation missing");

    // Bände vorhanden
    for (const sel of [
      ".block-logos",
      ".block-services",
      ".block-marquee",
      ".block-portfolio",
      ".block-stats",
      ".block-process",
      ".block-testimonials",
      ".block-cta",
    ]) {
      await expect(page.locator(sel).first(), `${sel} fehlt`).toHaveCount(1);
    }

    // Footer-CTA
    await expect(page.locator(".site-footer")).toBeVisible();

    await page.screenshot({ path: shot("landing-full", testInfo.project.name), fullPage: true });
  });

  test("Services-Akkordeon öffnet und schließt", async ({ page }) => {
    await page.goto(withTheme(QA.paths.home), { waitUntil: "domcontentloaded" });
    const row = page.locator(".service-row").first();
    await row.scrollIntoViewIfNeeded();
    const summary = row.locator(".service-row__summary");
    await summary.click();
    await expect(row).toHaveAttribute("open", "");
    await summary.click();
    await expect(row).not.toHaveAttribute("open", "");
  });

  test("kein horizontaler Scroll", async ({ page }) => {
    await page.goto(withTheme(QA.paths.home), { waitUntil: "networkidle" });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("404-Seite mit Personality", async ({ page }, testInfo) => {
    await page.goto(withTheme(QA.paths.notFound), { waitUntil: "networkidle" });
    await expect(page.locator(".main-404__code")).toBeVisible();
    await expect(page.locator(".main-404 .btn--primary")).toBeVisible();
    await page.screenshot({ path: shot("404", testInfo.project.name), fullPage: true });
  });

  test("Suche rendert mit Formular", async ({ page }, testInfo) => {
    await page.goto(withTheme(QA.paths.search), { waitUntil: "networkidle" });
    await expect(page.locator(".main-search__form input[type='search']")).toBeVisible();
    await page.screenshot({ path: shot("search", testInfo.project.name), fullPage: true });
  });

  test("Produktseite rendert mit Kauf-Button", async ({ page }, testInfo) => {
    await page.goto(withTheme(QA.paths.product), { waitUntil: "networkidle" });
    if (QA.product.handle) {
      await expect(page.locator(".main-product__title")).toBeVisible();
      await expect(page.locator(".main-product__add")).toBeVisible();
    }
    await page.screenshot({ path: shot("product", testInfo.project.name), fullPage: true });
  });

  test("Cart: leerer Zustand oder Artikel-Liste", async ({ page }, testInfo) => {
    await page.goto(withTheme(QA.paths.cart), { waitUntil: "networkidle" });
    const empty = page.locator(".main-cart__empty");
    const items = page.locator(".main-cart__items");
    expect((await empty.count()) + (await items.count())).toBeGreaterThan(0);
    await page.screenshot({ path: shot("cart", testInfo.project.name), fullPage: true });
  });

  test("Mobile: Drawer-Menü öffnet", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "nur mobile");
    await page.goto(withTheme(QA.paths.home), { waitUntil: "domcontentloaded" });
    const burger = page.locator(".site-header__burger");
    await expect(burger).toBeVisible();
    await burger.click();
    await expect(page.locator(".site-header__panel")).toBeVisible();
    await page.screenshot({ path: shot("mobile-menu", testInfo.project.name) });
  });
});
