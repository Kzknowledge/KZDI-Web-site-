import { test, expect } from "@playwright/test";

const baseURL = process.env.BASE_URL || "http://127.0.0.1:4173";

async function runSmokeTest(page, viewportName) {
  const errors = [];
  const externalCDNRequests = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error" && /content security policy|refused to load|blocked by/i.test(message.text())) {
      errors.push(message.text());
    }
  });
  page.on("request", request => {
    if (/cdn\.tailwindcss\.com|unpkg\.com\/lucide/i.test(request.url())) externalCDNRequests.push(request.url());
  });

  const response = await page.goto(baseURL, { waitUntil: "networkidle" });
  expect(response?.status(), viewportName + " homepage status").toBe(200);
  await expect(page.locator("h1")).toContainText("Practical Digital Intelligence");
  await expect(page.locator('link[href="/assets/css/site.css"]')).toHaveCount(1);
  await expect(page.locator('script[src="/assets/js/main.js"]')).toHaveCount(1);
  await expect(page.locator("svg.lucide-menu, #mobileMenuToggle svg")).toHaveCount(1);
  expect(externalCDNRequests, "CDN dependencies must be local").toEqual([]);
  expect(errors, "browser errors and CSP violations").toEqual([]);
}

test("desktop viewport loads without CSP violations", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await runSmokeTest(page, "desktop");
});

test("mobile viewport loads and navigation works without CSP violations", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await runSmokeTest(page, "mobile");
  await expect(page.locator("#mobileMenu")).toBeHidden();
  await expect(page.locator("#mobileMenu")).toHaveAttribute("inert", "");
  const toggle = page.locator("#mobileMenuToggle");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#mobileMenu")).toBeVisible();
  await expect(page.locator("#mobileMenu")).not.toHaveAttribute("inert", "");
  await page.locator('#mobileMenu a[href="#connect"]').click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#mobileMenu")).toBeHidden();
  await expect(page.locator("#mobileMenu")).toHaveAttribute("inert", "");
  const focusableCount = await page.locator("#mobileMenu a:visible").count();
  expect(focusableCount, "closed navigation must not expose focusable links").toBe(0);
});


test("mobile layouts fit narrow phone viewports without horizontal scrolling", async ({ page }) => {
  for (const width of [320, 360, 375, 390, 414, 430]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(baseURL, { waitUntil: "networkidle" });
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
      offenders: [...document.querySelectorAll("body *")]
        .filter(el => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && (r.left < -1 || r.right > document.documentElement.clientWidth + 1);
        })
        .slice(0, 8)
        .map(el => ({ tag: el.tagName, id: el.id, className: String(el.className).slice(0, 100), left: Math.round(el.getBoundingClientRect().left), right: Math.round(el.getBoundingClientRect().right) }))
    }));
    expect(dimensions.document, `document overflows at ${width}px: ${JSON.stringify(dimensions.offenders)}`).toBeLessThanOrEqual(dimensions.viewport + 1);
    expect(dimensions.body, `body overflows at ${width}px`).toBeLessThanOrEqual(dimensions.viewport + 1);
  }
});
