import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { rejectOptionalCookieButton } from "./components/cookie-consent.js";
import { expect, test } from "./fixtures.js";
import { ContactPage } from "./pages/contact.page.js";
import { forStory } from "./story-cases.js";

const details = forStory("KAN-56");
const confirmation = "Your message was sent.";
const values = {
  name: " Visitor ",
  email: "visitor@example.test",
  message: " Hello ",
};

async function expectValues(contact: ContactPage, input = values) {
  await expect(contact.name).toHaveValue(input.name);
  await expect(contact.email).toHaveValue(input.email);
  await expect(contact.message).toHaveValue(input.message);
}

const navigationTitle =
  "KAN-56-TC-001: Find Contact Us and navigate the form by keyboard";
test(navigationTitle, details(navigationTitle), async ({ page }) => {
  const contact = new ContactPage(page);
  await page.goto("/");
  const consent = rejectOptionalCookieButton(page);
  if (await consent.isVisible()) await consent.click();
  const footer = page.getByRole("navigation", { name: "Footer navigation" });
  await footer
    .getByRole("link", { name: "Terms of Service", exact: true })
    .focus();
  await page.keyboard.press("Tab");
  await expect(
    footer.getByRole("link", { name: "Contact Us", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/contact$/);
  await expect(contact.heading).toBeVisible();
  await page.getByRole("link", { name: "Register ↗", exact: true }).focus();
  for (const name of ["Name", "Email", "Message"]) {
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("textbox", { name, exact: true }),
    ).toBeFocused();
  }
  await page.keyboard.press("Tab");
  await expect(contact.submit).toBeFocused();
});

const validationTitle =
  "KAN-56-TC-003: Server validation identifies the field and retains values";
test(validationTitle, details(validationTitle), async ({ page }) => {
  const contact = new ContactPage(page);
  await contact.open();
  const invalid = { ...values, message: "   " };
  await contact.fill(invalid);
  await contact.submit.click();
  const message = page.getByRole("textbox", { name: "Message", exact: true });
  await expect(message).toHaveAttribute("aria-invalid", "true");
  await expect(message).toHaveAccessibleDescription("Enter a message.");
  await expect(message).toBeFocused();
  await expect(contact.error).toHaveText("Check the form fields.");
  await expectValues(contact, invalid);
});

const persistenceTitle =
  "KAN-56-TC-004: Confirmation waits for one private normalized record";
test(persistenceTitle, details(persistenceTitle), async ({ page, app }) => {
  const contact = new ContactPage(page);
  let release!: () => void;
  let started = false;
  const hold = new Promise<void>((resolve) => {
    release = resolve;
  });
  app.contact.beforeSave = async () => {
    started = true;
    await hold;
  };
  try {
    await contact.open();
    await contact.fill(values);
    await contact.submit.click();
    await expect.poll(() => started).toBe(true);
    await expect(contact.status).toBeEmpty();
  } finally {
    release();
  }
  await expect(contact.status).toHaveText(confirmation);
  const files = await readdir(app.contact.directory);
  expect(files).toHaveLength(1);
  const record = JSON.parse(
    await readFile(join(app.contact.directory, files[0]!), "utf8"),
  );
  expect(record).toMatchObject({
    name: "Visitor",
    email: "visitor@example.test",
    message: "Hello",
  });
  expect((await page.request.get("/api/contact")).status()).toBe(404);
});

const retryTitle =
  "KAN-56-TC-005: Failed storage preserves values for a manual retry";
test(retryTitle, details(retryTitle), async ({ page, app }) => {
  const contact = new ContactPage(page);
  let attempts = 0;
  app.contact.beforeSave = async () => {
    attempts++;
    if (attempts === 1) throw new Error("Fixture storage failure");
  };
  await contact.open();
  await contact.fill(values);
  const submit = contact.submit;
  await submit.click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Something went wrong." }),
  ).toBeVisible();
  await expect(contact.status).toBeEmpty();
  await expectValues(contact);
  expect(attempts).toBe(1);
  await expect(readdir(app.contact.directory)).rejects.toMatchObject({
    code: "ENOENT",
  });
  await submit.click();
  await expect(contact.status).toHaveText(confirmation);
  expect(attempts).toBe(2);
  expect(await readdir(app.contact.directory)).toHaveLength(1);
});
