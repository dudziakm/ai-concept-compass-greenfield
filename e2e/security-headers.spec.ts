// risk: a change drops the security headers, or the CSP blocks the app's own scripts and styles
// seed: e2e/seed.spec.ts
import { expect, test } from "@playwright/test";

const SECURITY_HEADERS = {
  "referrer-policy": "strict-origin-when-cross-origin",
  "strict-transport-security": "max-age=31536000",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
};

test.describe("Security headers", () => {
  test("pages and the API send the security headers", async ({ page }) => {
    for (const path of ["/", "/dashboard", "/api/dashboard"]) {
      const response = await page.request.get(path);
      expect(response.status(), path).toBe(200);
      expect(response.headers(), path).toMatchObject(SECURITY_HEADERS);
    }
  });

  test("the CSP allows only the app's own files and blocks nothing on the dashboard", async ({ page }) => {
    test.skip(!process.env.E2E_BASE_URL, "astro dev sends no CSP, so this needs a deployed build");
    const violations: string[] = [];
    page.on("console", (message) => {
      if (message.text().includes("Content Security Policy")) violations.push(message.text());
    });

    const response = await page.goto("/dashboard");
    const csp = response?.headers()["content-security-policy"] ?? "";
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain("unsafe-inline");

    await expect(page.getByRole("heading", { name: "Wszystkie pojęcia" })).toBeVisible();
    await page.getByRole("button", { name: "Dodaj pojęcie" }).click();
    await expect(page.getByLabel("Nazwa pojęcia")).toBeVisible();
    expect(violations).toEqual([]);
  });
});
