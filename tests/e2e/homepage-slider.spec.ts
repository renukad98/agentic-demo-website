import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures.js";
import { HomepageSlider } from "./pages/homepage-slider.page.js";
import { forStory } from "./story-cases.js";

const details = forStory("KAN-171");

async function freezeClock(page: Page) {
  const time = new Date("2026-01-01T12:00:00Z");
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
}

const content = "KAN-171-TC-001: Render three slides and follow their actions";
test(content, details(content), async ({ page }) => {
  const slider = new HomepageSlider(page);
  await test.step("Given the visitor opens the existing homepage", async () => {
    await slider.visit();
  });
  await test.step("Then the existing homepage heading, actions and footer remain visible", async () => {
    await expect(
      page.getByRole("heading", { level: 1, name: /Your space/ }),
    ).toBeVisible();
    await expect(slider.homeActions.getByRole("link")).toHaveCount(2);
    await expect(
      page.getByRole("navigation", { name: "Footer navigation" }),
    ).toBeVisible();
  });
  await test.step("When each slide is selected, then its content and action work", async () => {
    const destinations = [
      ["Create your account", "Get started", "/register"],
      ["Pick up where you left off", "Sign in", "/login"],
      ["Get in touch", "Contact us", "/contact.html"],
    ] as const;

    for (const [index, [heading, action, path]] of destinations.entries()) {
      if (index > 0) await slider.visit();
      await slider.select(index + 1);
      await expect(slider.activeSlide).toHaveCount(1);
      await expect(
        slider.activeSlide.getByRole("heading", { name: heading }),
      ).toBeVisible();
      await expect(slider.activeSlide.locator("p")).toHaveText(/\S/);
      await expect
        .poll(() =>
          slider.activeSlide
            .locator("img")
            .evaluate((image: HTMLImageElement) => image.naturalWidth),
        )
        .toBeGreaterThan(0);
      await slider.activeSlide.getByRole("link", { name: action }).click();
      await expect(page).toHaveURL(path);
    }
  });
});

const rotation = "KAN-171-TC-002: Rotate every five seconds and wrap";
test(rotation, details(rotation), async ({ page }) => {
  const slider = new HomepageSlider(page);
  await test.step("Given the slider opens with rotation enabled", async () => {
    await freezeClock(page);
    await slider.visit();
  });
  await test.step("Then the first slide is active", async () => {
    await expect(slider.activeSlide).toHaveAttribute("aria-label", "1 of 3");
  });
  await test.step("When each five-second boundary is reached, then it advances and wraps", async () => {
    await page.clock.runFor(4999);
    await expect(slider.activeSlide).toHaveAttribute("aria-label", "1 of 3");
    await page.clock.runFor(1);
    await expect(slider.activeSlide).toHaveAttribute("aria-label", "2 of 3");
    for (const slide of [3, 1]) {
      await page.clock.runFor(5000);
      await expect(slider.activeSlide).toHaveAttribute(
        "aria-label",
        `${slide} of 3`,
      );
    }
  });
});

const navigation = "KAN-171-TC-003: Navigate with Previous, Next and dots";
test(navigation, details(navigation), async ({ page }) => {
  const slider = new HomepageSlider(page);
  await test.step("Given the visitor opens the slider with reduced motion", async () => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await slider.visit();
  });
  for (const [name, action, position] of [
    ["Previous", () => slider.previous.click(), 3],
    ["Next", () => slider.next.click(), 1],
    ["dot 2", () => slider.select(2), 2],
  ] as const) {
    await test.step(`When ${name} is activated`, async () => {
      await action();
    });
    await test.step(`Then slide ${position} and its dot are current`, async () => {
      await expect(slider.activeSlide).toHaveAttribute(
        "aria-label",
        `${position} of 3`,
      );
      await expect(slider.dots.nth(position - 1)).toHaveAttribute(
        "aria-current",
        "true",
      );
      await expect(slider.root.locator('[aria-current="true"]')).toHaveCount(1);
    });
  }
});

const pause = "KAN-171-TC-004: Pause and resume rotation";
test(pause, details(pause), async ({ page }) => {
  const slider = new HomepageSlider(page);
  await test.step("Given the visitor opens the slider with a controlled clock", async () => {
    await freezeClock(page);
    await slider.visit();
  });
  await test.step("When the visitor clicks Pause", async () => {
    await slider.rotation.click();
  });
  await test.step("Then the slider remains on slide 1 for a full interval", async () => {
    await expect(slider.rotation).toHaveText("Resume");
    await page.clock.runFor(5000);
    await expect(slider.activeSlide).toHaveAttribute("aria-label", "1 of 3");
  });
  await test.step("When resumed, then rotation advances until focus re-enters", async () => {
    await slider.rotation.click();
    await page.clock.runFor(5000);
    await expect(slider.activeSlide).toHaveAttribute("aria-label", "2 of 3");
    await slider.homeActions.getByRole("link").first().focus();
    await slider.previous.focus();
    await page.clock.runFor(5000);
    await expect(slider.activeSlide).toHaveAttribute("aria-label", "2 of 3");
    await expect(slider.rotation).toHaveText("Resume");
  });
  await test.step("Given reduced motion, then the slider starts paused", async () => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await slider.visit();
    await page.clock.runFor(5000);
    await expect(slider.rotation).toHaveText("Resume");
    await expect(slider.activeSlide).toHaveAttribute("aria-label", "1 of 3");
  });
});

const keyboard = "KAN-171-TC-005: Operate controls by keyboard";
test(keyboard, details(keyboard), async ({ page }) => {
  const slider = new HomepageSlider(page);
  await test.step("Given the visitor opens the slider with reduced motion", async () => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await slider.visit();
  });
  await test.step("When tabbing through the carousel, then only visible controls receive focus", async () => {
    await slider.homeActions.getByRole("link").last().focus();
    const tabOrder = [
      slider.rotation,
      slider.previous,
      ...Array.from({ length: 3 }, (_, index) => slider.dots.nth(index)),
      slider.next,
      slider.activeSlide.getByRole("link", { name: "Get started" }),
    ];
    for (const item of tabOrder) {
      await page.keyboard.press("Tab");
      await expect(item).toBeFocused();
      await expect(item).toHaveCSS("outline-style", /^(solid|auto)$/);
    }
    await page.keyboard.press("Tab");
    await expect(slider.root.locator(":focus")).toHaveCount(0);
  });
  await test.step("When the visitor activates Previous with Enter", async () => {
    await slider.previous.focus();
    await page.keyboard.press("Enter");
  });
  await test.step("Then focus stays on Previous and slide 3 is selected", async () => {
    await expect(slider.activeSlide).toHaveAttribute("aria-label", "3 of 3");
    await expect(slider.dots.nth(2)).toHaveAttribute("aria-current", "true");
    await expect(slider.previous).toBeFocused();
  });
});

const responsive = "KAN-171-TC-006: Fit mobile and desktop layouts";
test(responsive, details(responsive), async ({ page }) => {
  const slider = new HomepageSlider(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, slide] of [
    [320, 1],
    [1440, 2],
  ] as const) {
    await test.step(`Given a ${width}px viewport, then the active slide and controls fit`, async () => {
      await page.setViewportSize({ width, height: 900 });
      if (slide === 1) await slider.visit();
      else await slider.select(slide);
      await expect(slider.activeSlide.getByRole("heading")).toBeVisible();
      await expect(slider.activeSlide.locator("img")).toBeVisible();
      await expect(slider.activeSlide.getByRole("link")).toBeVisible();
      await expect(slider.next).toBeVisible();
      expect(
        await slider.root.evaluate(
          (element) => element.scrollWidth <= element.clientWidth,
        ),
      ).toBe(true);
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
      ).toBe(true);
    });
  }
});
