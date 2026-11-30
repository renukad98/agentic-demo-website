import type { Page } from "@playwright/test";
import { rejectOptionalCookieButton } from "./cookie-consent.js";

export class PrivacyPolicy {
  constructor(private readonly page: Page) {}

  get footer() {
    return this.page.getByRole("navigation", { name: "Footer navigation" });
  }

  get link() {
    return this.footer.getByRole("link", {
      name: "Privacy Policy",
      exact: true,
    });
  }

  get dialog() {
    return this.page.getByRole("dialog", {
      name: "Privacy Policy",
      exact: true,
    });
  }

  get close() {
    return this.dialog.getByRole("button", { name: "Close", exact: true });
  }

  get copy() {
    return this.dialog.getByRole("region", { name: "Policy text" });
  }

  async visit(path = "/") {
    await this.page.goto(path);
    const reject = rejectOptionalCookieButton(this.page);
    if (await reject.isVisible()) await reject.click();
  }
}
