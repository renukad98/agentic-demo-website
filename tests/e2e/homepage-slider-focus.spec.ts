import { expect, test } from "./fixtures.js";
import { HomepageSlider } from "./pages/homepage-slider.page.js";
import { forStory } from "./story-cases.js";

const title =
  "KAN-192-TC-001: Preserve keyboard focus on the active slide action during rotation";

test(title, forStory("KAN-192")(title), async ({ page }) => {
  const slider = new HomepageSlider(page);
  const action = slider.activeSlide.getByRole("link", { name: "Get started" });

  await test.step("Given the visitor opens the homepage with normal motion", async () => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const time = new Date("2026-01-01T12:00:00Z");
    await page.clock.install({ time });
    await page.clock.pauseAt(new Date(time.getTime() + 1000));
    await slider.visit();
    await slider.homeActions.getByRole("link").last().focus();
    await page.keyboard.press("Tab");
    await expect(slider.rotation).toBeFocused();
    await expect(slider.rotation).toHaveText("Resume");
    await expect(slider.activeSlide).toHaveAttribute("aria-label", "1 of 3");
  });

  await test.step("When the visitor resumes rotation and tabs to the slide action", async () => {
    await page.keyboard.press("Enter");
    await expect(slider.rotation).toBeFocused();
    await expect(slider.rotation).toHaveText("Pause");
    for (const control of [
      slider.previous,
      slider.dots.nth(0),
      slider.dots.nth(1),
      slider.dots.nth(2),
      slider.next,
      action,
    ]) {
      await page.keyboard.press("Tab");
      await expect(control).toBeFocused();
    }
    await expect(slider.rotation).toHaveText("Resume");
  });

  await test.step("Then the action stays visible and focused through the next interval", async () => {
    await page.clock.runFor(5000);
    await expect(action).toBeVisible();
    await expect(action).toBeFocused();
    await expect(slider.activeSlide).toHaveAttribute("aria-label", "1 of 3");
    await expect(slider.dots.nth(0)).toHaveAttribute("aria-current", "true");
  });

  await test.step("When the visitor tabs out and another interval elapses", async () => {
    await page.keyboard.press("Tab");
    await expect(slider.root.locator(":focus")).toHaveCount(0);
    await page.clock.runFor(5000);
  });

  await test.step("Then the slider stays paused on the first slide", async () => {
    await expect(slider.rotation).toHaveText("Resume");
    await expect(slider.activeSlide).toHaveAttribute("aria-label", "1 of 3");
  });

  await test.step("When the visitor returns and explicitly resumes rotation", async () => {
    await slider.rotation.focus();
    await page.keyboard.press("Enter");
    await expect(slider.rotation).toHaveText("Pause");
    await expect(slider.rotation).toBeFocused();
  });

  await test.step("Then a fresh five-second interval advances the slide without moving focus", async () => {
    await page.clock.runFor(4999);
    await expect(slider.activeSlide).toHaveAttribute("aria-label", "1 of 3");
    await expect(slider.dots.nth(0)).toHaveAttribute("aria-current", "true");
    await page.clock.runFor(1);
    await expect(slider.activeSlide).toHaveAttribute("aria-label", "2 of 3");
    await expect(slider.dots.nth(1)).toHaveAttribute("aria-current", "true");
    await expect(slider.rotation).toBeFocused();
  });
});
