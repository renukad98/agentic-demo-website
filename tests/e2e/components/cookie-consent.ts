import type { Page } from "@playwright/test";

export function rejectOptionalCookieButton(page: Page) {
  return page.getByRole("button", { name: "Reject Optional", exact: true });
}
