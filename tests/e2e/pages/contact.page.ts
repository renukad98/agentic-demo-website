import type { Page } from "@playwright/test";

export class ContactPage {
  readonly heading;
  readonly rejectOptional;
  readonly name;
  readonly email;
  readonly message;
  readonly submit;
  readonly status;
  readonly error;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { name: "Contact Us" });
    this.rejectOptional = page.getByRole("button", {
      name: "Reject Optional",
      exact: true,
    });
    this.name = page.getByLabel("Name", { exact: true });
    this.email = page.getByLabel("Email", { exact: true });
    this.message = page.getByLabel("Message", { exact: true });
    this.submit = page.getByRole("button", { name: "Submit", exact: true });
    this.status = page.locator("#contact-status");
    this.error = page.locator("#contact-error");
  }

  async open() {
    await this.page.goto("/contact");
    await this.rejectOptional.click();
  }

  async fill(input: { name: string; email: string; message: string }) {
    await this.name.fill(input.name);
    await this.email.fill(input.email);
    await this.message.fill(input.message);
  }
}
