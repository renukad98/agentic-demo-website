import type { Page } from "@playwright/test";
import { rejectOptionalCookieButton } from "../components/cookie-consent.js";

export class LoginPage {
  readonly loginLink;
  readonly show;
  readonly hide;
  readonly password;
  readonly email;
  readonly submit;

  constructor(private readonly page: Page) {
    this.loginLink = page.getByRole("link", { name: "Login", exact: true });
    this.show = page.getByRole("button", {
      name: "Show password",
      exact: true,
    });
    this.hide = page.getByRole("button", {
      name: "Hide password",
      exact: true,
    });
    this.password = page.getByLabel("Password", { exact: true });
    this.email = page.getByLabel("Email address", { exact: true });
    this.submit = page.getByRole("button", { name: /Log in/i });
  }

  async open() {
    await this.page.goto("/login");
    await rejectOptionalCookieButton(this.page).click();
  }
}
