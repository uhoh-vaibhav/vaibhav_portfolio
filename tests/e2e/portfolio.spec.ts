import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const INDEXABLE_ROUTES = [
  "/",
  "/about",
  "/projects",
  "/projects/careeros",
  "/projects/talent-risk",
  "/projects/mirage-money",
  "/contact",
] as const;
const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 640, height: 900 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1536, height: 960 },
] as const;

test.describe("Portfolio end-to-end & accessibility checks", () => {
  for (const route of INDEXABLE_ROUTES) {
    test(`renders ${route} cleanly with enforced CSP, SEO tags and zero axe violations`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });
      page.on("pageerror", (err) => pageErrors.push(err.message));

      const response = await page.goto(route, { waitUntil: "load" });
      expect(response?.status()).toBe(200);
      expect(response?.headers()["content-security-policy"]).toContain("default-src 'self'");
      expect(response?.headers()["content-security-policy-report-only"]).toBeUndefined();

      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        route === "/" ? /^https?:\/\/[^/]+\/?$/ : new RegExp(`${route}$`),
      );
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        "content",
        /\/opengraph-image/,
      );

      const axeResults = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(axeResults.violations).toEqual([]);

      const images = page.locator("img");
      const imageCount = await images.count();
      for (let i = 0; i < imageCount; i++) {
        const img = images.nth(i);
        await img.scrollIntoViewIfNeeded();
        await expect
          .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
          .toBe(true);
      }

      expect(pageErrors).toEqual([]);
      expect(consoleErrors).toEqual([]);
    });
  }

  test("Person JSON-LD contains name and profile links without email or phone", async ({
    page,
  }) => {
    await page.goto("/");
    const jsonLdText = await page
      .locator('script[type="application/ld+json"]')
      .first()
      .textContent();
    expect(jsonLdText).toBeTruthy();
    const parsed = JSON.parse(jsonLdText!) as Record<string, unknown>;
    expect(parsed["@type"]).toBe("Person");
    expect(parsed.name).toBe("Vaibhav Sahu");
    expect(parsed.email).toBeUndefined();
    expect(parsed.telephone).toBeUndefined();
  });

  test("serves sitemap.xml and robots.txt correctly and excludes dev/research when unconfigured", async ({
    request,
  }) => {
    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).toContain("/about</loc>");
    expect(sitemapXml).toContain("/projects/careeros</loc>");
    expect(sitemapXml).toContain("/projects/talent-risk</loc>");
    expect(sitemapXml).toContain("/projects/mirage-money</loc>");
    expect(sitemapXml).not.toContain("/resume");
    expect(sitemapXml).not.toContain("/api/");
    expect(sitemapXml).not.toContain("/dev/");
    expect(sitemapXml).not.toContain("/research");

    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.status()).toBe(200);
    const robotsTxt = await robotsRes.text();
    expect(robotsTxt).toContain("Sitemap:");
    expect(robotsTxt).not.toContain("Disallow: /resume");

    const devRes = await request.get("/dev/design-system");
    expect(devRes.status()).toBe(404);

    const researchRes = await request.get("/research");
    expect(researchRes.status()).toBe(404);
  });

  test("/experience redirects to /about#experience", async ({ page }) => {
    await page.goto("/experience");
    await expect(page).toHaveURL(/\/about#experience$/);
    await expect(page.locator("#experience")).toBeAttached();
  });

  test("supports keyboard skip-link navigation and accessible mobile menu focus management", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");

    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Skip to main content" });
    await expect(skipLink).toBeFocused();
    await skipLink.press("Enter");
    await expect(page.locator("#main")).toBeFocused();

    const menuButton = page.getByRole("button", { name: "Open menu" });
    await menuButton.click();
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(menuButton).toBeFocused();
  });

  test("Midnight Aurora background respects mobile, reduced-motion, forced-colors and print media rules", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "load" });
    const desktopBg = await page.evaluate(() => {
      const root = document.querySelector(".site-bg");
      const aurora = document.querySelector(".animate-aurora");
      return {
        rootDisplay: root ? getComputedStyle(root).display : null,
        auroraAnim: aurora ? getComputedStyle(aurora).animationName : null,
      };
    });
    expect(desktopBg.rootDisplay).not.toBe("none");
    expect(desktopBg.auroraAnim).toContain("aurora-drift");

    await page.setViewportSize({ width: 390, height: 844 });
    const mobileAnim = await page.evaluate(() => {
      const aurora = document.querySelector(".animate-aurora");
      return aurora ? getComputedStyle(aurora).animationName : null;
    });
    expect(mobileAnim).toBe("none");

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const reducedAnim = await page.evaluate(() => {
      const aurora = document.querySelector(".animate-aurora");
      return aurora ? getComputedStyle(aurora).animationName : null;
    });
    expect(reducedAnim).toBe("none");

    await page.emulateMedia({ media: "print" });
    const printDisplay = await page.evaluate(() => {
      const root = document.querySelector(".site-bg");
      return root ? getComputedStyle(root).display : null;
    });
    expect(printDisplay).toBe("none");

    await page.emulateMedia({ media: "screen", forcedColors: "active" });
    const forcedColorsDisplay = await page.evaluate(() => {
      const root = document.querySelector(".site-bg");
      return root ? getComputedStyle(root).display : null;
    });
    expect(forcedColorsDisplay).toBe("none");
  });

  test("has no horizontal overflow across all target breakpoints", async ({ page }) => {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize(vp);
      for (const route of INDEXABLE_ROUTES) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(overflow, `Overflow on ${route} at ${vp.width}px`).toBe(false);
      }
    }
  });

  test("Contact form validates, handles mocked error fallback and succeeds cleanly", async ({
    page,
  }) => {
    // Stub Turnstile script locally so E2E never depends on external network during tests.
    await page.route("https://challenges.cloudflare.com/**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: `
          (function() {
            var lastCallback = null;
            var seq = 0;
            window.turnstile = {
              render: function(_el, opts) {
                lastCallback = opts.callback;
                setTimeout(function() { if (lastCallback) lastCallback("e2e-turnstile-token-" + (++seq)); }, 10);
                return "w1";
              },
              reset: function() {
                setTimeout(function() { if (lastCallback) lastCallback("e2e-turnstile-token-" + (++seq)); }, 10);
              },
              remove: function() { lastCallback = null; }
            };
          })();
        `,
      });
    });

    await page.goto("/contact");

    // Empty submit moves focus to the first invalid field.
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByLabel(/Name/)).toBeFocused();

    await page.getByRole("textbox", { name: /Name/ }).fill("Jane Recruiter");
    await page.getByRole("textbox", { name: /Email/ }).fill("jane@company.com");
    await page.getByRole("textbox", { name: /Subject/ }).fill("Backend Engineer Role");
    await page
      .getByRole("textbox", { name: /Message/ })
      .fill("Hi Vaibhav, we would like to schedule an engineering interview.");

    // First test 429 fallback handling.
    await page.route("**/api/contact", async (route) => {
      await route.fulfill({ status: 429, contentType: "text/plain", body: "Too Many Requests" });
    });
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("status")).toContainText("Too many submissions");
    await expect(
      page.getByRole("status").getByRole("link", { name: "vaibhavsahu8840@gmail.com" }),
    ).toBeVisible();

    // Now test 200 success confirmation.
    await page.unroute("**/api/contact");
    await page.route("**/api/contact", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ ok: true, code: "ok", message: "Sent" }),
      });
    });
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("status")).toContainText("Message sent");
    await expect(page.getByRole("button", { name: "Send another message" })).toBeVisible();
  });
});
