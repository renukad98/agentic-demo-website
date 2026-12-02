import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import type { Locator, Page } from "@playwright/test";
import { PrivacyPolicy } from "./components/privacy-policy.js";
import { expect, test } from "./fixtures.js";
import { forStory } from "./story-cases.js";

const details = forStory("KAN-131");

async function tabTo(page: Page, target: Locator) {
  for (let step = 0; step < 32; step++) {
    if (await target.evaluate((element) => element === document.activeElement))
      return;
    await page.keyboard.press("Tab");
  }
  await expect(target).toBeFocused();
}

async function expectFocusIndicator(target: Locator) {
  await expect(target).toBeFocused();
  await expect(target).toHaveCSS("outline-style", /^(solid|auto)$/);
  await expect(target).toHaveCSS("outline-width", /[1-9][\d.]*px/);
}

const pointer =
  "KAN-131-TC-001: Open from the shared footer and close by pointer";
test(pointer, details(pointer), async ({ page }) => {
  const policy = new PrivacyPolicy(page);
  for (const path of ["/", "/login"]) {
    await policy.visit(path);
    const heading = page.locator("main h1");
    const title = await heading.innerText();
    const url = page.url();
    await expect(policy.link).toBeVisible();
    await expect(policy.dialog).toHaveCount(0);
    await policy.link.click();
    await expect(policy.dialog).toHaveCount(1);
    await expect(
      policy.copy.getByText("Information we hold", { exact: true }),
    ).toBeVisible();
    await expect(page).toHaveURL(url);
    await expect(heading).toHaveText(title, { useInnerText: true });
    await policy.close.click();
    await expect(policy.dialog).toHaveCount(0);
    await expect(policy.link).toBeFocused();
  }
});

const escape = "KAN-131-TC-002: Open with Enter and dismiss with Escape";
test(escape, details(escape), async ({ page }) => {
  const policy = new PrivacyPolicy(page);
  await policy.visit();
  const url = page.url();
  await tabTo(page, policy.link);
  await expectFocusIndicator(policy.link);
  await page.keyboard.press("Enter");
  await expect(policy.dialog).toBeVisible();
  await expect(policy.close).toBeFocused();
  await expect(page).toHaveURL(url);
  await page.keyboard.press("Escape");
  await expect(policy.dialog).toHaveCount(0);
  await expect(policy.link).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(policy.dialog).toHaveCount(0);
  await expect(policy.link).toBeFocused();
  await expect(page).toHaveURL(url);
  await page.keyboard.press("Enter");
  await expect(policy.dialog).toHaveCount(1);
});

const keyboard = "KAN-131-TC-003: Contain focus and close using the keyboard";
test(keyboard, details(keyboard), async ({ page }) => {
  test.setTimeout(60_000);
  const policy = new PrivacyPolicy(page);
  await policy.visit();
  await tabTo(page, policy.link);
  await page.keyboard.press("Enter");
  await expectFocusIndicator(policy.close);
  await expect(
    policy.copy.getByText("Information we hold", { exact: true }),
  ).toBeVisible();
  for (const key of ["Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    await expectFocusIndicator(policy.copy);
    await page.keyboard.press(key);
    await expectFocusIndicator(policy.close);
  }
  await page.keyboard.press("Enter");
  await expect(policy.dialog).toHaveCount(0);
  await expect(policy.link).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    policy.footer.getByRole("link", { name: "Cookie Policy" }),
  ).toBeFocused();
});

const responsive =
  "KAN-131-TC-004: Keep privacy content reachable on desktop and small mobile screens";
test(responsive, details(responsive), async ({ browser, baseURL }) => {
  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 320, height: 400 },
  ]) {
    const context = await browser.newContext({ baseURL, viewport });
    try {
      const page = await context.newPage();
      const policy = new PrivacyPolicy(page);
      await test.step("Given a signed-out visitor at the target viewport", async () => {
        await policy.visit();
      });
      await test.step("When the visitor opens Privacy Policy, then Close receives focus", async () => {
        await policy.link.click();
        await expect(policy.close).toBeFocused();
      });
      await test.step("Then the policy text and Close are reachable by keyboard", async () => {
        const finalParagraph = policy.copy.getByText(
          /The local operator is responsible/,
        );
        await expect(finalParagraph).toBeVisible();
        const overflows = () =>
          policy.copy.evaluate(
            (element) => element.scrollHeight > element.clientHeight,
          );
        if (viewport.width === 320 && !(await overflows())) {
          await page.setViewportSize({ width: 320, height: 240 });
        }
        const size = page.viewportSize()!;
        const bounds = await policy.dialog.boundingBox();
        expect(bounds).not.toBeNull();
        expect(bounds!.x).toBeGreaterThanOrEqual(0);
        expect(bounds!.y).toBeGreaterThanOrEqual(0);
        expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(size.width);
        expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(size.height);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        expect(
          await policy.copy.evaluate(
            (element) => element.scrollWidth <= element.clientWidth,
          ),
        ).toBe(true);
        if (viewport.width === 320) expect(await overflows()).toBe(true);
        if (await overflows()) {
          await page.keyboard.press("Tab");
          await expect(policy.copy).toBeFocused();
          await page.keyboard.press("End");
          await expect
            .poll(() => policy.copy.evaluate((element) => element.scrollTop))
            .toBeGreaterThan(0);
          await expect(finalParagraph).toBeInViewport();
          await page.keyboard.press("Tab");
        }
        await expect(finalParagraph).toBeInViewport();
        await expect(policy.close).toBeFocused();
        await expect(policy.close).toBeInViewport();
      });
      await test.step("When the visitor activates Close, then focus returns to the footer link", async () => {
        await page.keyboard.press("Enter");
        await expect(policy.dialog).toHaveCount(0);
        await expect(policy.link).toBeFocused();
      });
    } finally {
      await context.close();
    }
  }
});

const notice =
  "KAN-131-TC-005: Preserve direct Privacy Notice navigation and registration acknowledgment";
test(notice, details(notice), async ({ page }) => {
  const policy = new PrivacyPolicy(page);
  await policy.visit();
  await policy.footer.getByRole("link", { name: "Privacy Notice" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(
    page.getByRole("heading", { name: "Privacy Notice" }),
  ).toBeVisible();
  await page.goto("/register");
  const checkbox = page.locator('input[name="privacyAcknowledged"]');
  await expect(checkbox).toHaveAttribute("required", "");
  await expect(checkbox).not.toBeChecked();
  const [popup] = await Promise.all([
    page.waitForEvent("popup"),
    page
      .locator("main")
      .getByRole("link", { name: /privacy notice/i })
      .click(),
  ]);
  await expect(popup).toHaveURL(/\/privacy$/);
  await expect(
    popup.getByRole("heading", { name: "Privacy Notice" }),
  ).toBeVisible();
  await expect(checkbox).not.toBeChecked();
});

const cookies = "KAN-131-TC-006: Preserve Cookie Settings after modal use";
test(cookies, details(cookies), async ({ page }) => {
  const policy = new PrivacyPolicy(page);
  await policy.visit();
  const consent = () =>
    page.evaluate(() =>
      JSON.parse(localStorage.getItem("agentic.consent") ?? "null"),
    );
  const before = await consent();
  expect(before).toMatchObject({
    functional: false,
    analytics: false,
    marketing: false,
  });
  await policy.link.click();
  await expect(policy.dialog).toBeVisible();
  expect(await consent()).toEqual(before);
  await page.keyboard.press("Escape");
  await expect(policy.dialog).toHaveCount(0);
  expect(await consent()).toEqual(before);
  await policy.footer.getByRole("button", { name: "Cookie Settings" }).click();
  const settings = page.getByRole("dialog").filter({
    has: page.getByRole("checkbox", { name: /Strictly Necessary/ }),
  });
  await expect(settings).toBeVisible();
  const necessary = settings.getByRole("checkbox", {
    name: /Strictly Necessary/,
  });
  await expect(necessary).toBeChecked();
  await expect(necessary).toBeDisabled();
  for (const name of ["Functional", "Analytics", "Marketing"]) {
    await expect(
      settings.getByRole("checkbox", { name, exact: true }),
    ).not.toBeChecked();
  }
});

const copy = "KAN-131-TC-007: Display the approved privacy copy";
test(copy, details(copy), async ({ page }) => {
  const html = readFileSync("public/privacy.html", "utf8").replace(
    /\r\n/g,
    "\n",
  );
  expect(createHash("sha256").update(html).digest("hex")).toBe(
    "27a5ec9d903c086d33e98de71c4618aa46e7d04977a2153547f274ebdcc233f7",
  );
  const source = new JSDOM(html);
  const normalize = (value: string) => value.replace(/\s+/g, " ").trim();
  const expected = Array.from(
    source.window.document.querySelectorAll(
      "article.legal > p, article.legal > h2",
    ),
    (element) => normalize(element.textContent ?? ""),
  );
  source.window.close();
  expect(expected.length).toBeGreaterThan(0);
  const policy = new PrivacyPolicy(page);
  await policy.visit();
  await policy.link.click();
  await expect(
    policy.dialog.getByRole("heading", { name: "Privacy Policy", exact: true }),
  ).toBeVisible();
  await expect(policy.copy.locator("p, h3")).toHaveText(expected);
});
