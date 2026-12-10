import type { Page } from "@playwright/test";
import { rejectOptionalCookieButton } from "../components/cookie-consent.js";

export class HomepageSlider {
  readonly root;
  readonly activeSlide;
  readonly dots;
  readonly previous;
  readonly next;
  readonly rotation;
  readonly homeActions;

  constructor(private readonly page: Page) {
    this.root = page.getByRole("region", { name: "Explore the demo" });
    this.activeSlide = this.root.locator("[data-slider-slide]:visible");
    this.dots = this.root.getByRole("button", { name: /^Slide / });
    this.previous = this.root.getByRole("button", {
      name: "Previous",
      exact: true,
    });
    this.next = this.root.getByRole("button", { name: "Next", exact: true });
    this.rotation = this.root.getByRole("button", { name: /^(Pause|Resume)$/ });
    this.homeActions = page.locator("#home-actions");
  }

  async visit() {
    await this.page.goto("/");
    const reject = rejectOptionalCookieButton(this.page);
    if (await reject.isVisible()) await reject.click();
  }

  async select(number: number) {
    await this.dots.nth(number - 1).click();
  }
}
