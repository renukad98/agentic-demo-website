import { TasksPage } from "./pages/tasks.page.js";
import { taskCaseDetails } from "./story-cases.js";
import { test, expect, signIn } from "./fixtures.js";

test(
  "TM-TC-05/20: keyboard create, dialog cancellation/focus and narrow layout",
  taskCaseDetails("TM-TC-05/20:"),
  async ({ page, app }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const tasks = new TasksPage(page);
    await signIn(page, app.users[0]!);
    await tasks.title.focus();
    await page.keyboard.type("Keyboard task");
    await page.keyboard.press("Tab");
    await expect(tasks.description).toBeFocused();
    await tasks.createButton.focus();
    await page.keyboard.press("Enter");
    const card = tasks.cards;
    await expect(card).toBeVisible();
    const deletion = card.getByRole("button", { name: "Delete", exact: true });
    await deletion.focus();
    await page.keyboard.press("Enter");
    await expect(tasks.cancelDeletion).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(tasks.deleteDialog).not.toBeVisible();
    await expect(deletion).toBeFocused();
    await expect(card).toBeVisible();
    await deletion.click();
    await tasks.confirmDeletion.click();
    await expect(tasks.listHeading).toBeFocused();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  },
);
