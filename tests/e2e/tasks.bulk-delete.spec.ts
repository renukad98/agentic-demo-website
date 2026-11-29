import type { Page } from "@playwright/test";
import {
  apiLogin,
  createTask,
  expect,
  signIn,
  test,
  token,
} from "./fixtures.js";
import { TasksPage } from "./pages/tasks.page.js";
import { forStory } from "./story-cases.js";

const details = forStory("KAN-39");
const bulkPath = "/api/tasks/completed";
async function createCompleted(page: Page, title: string) {
  const task = await createTask(page.request, title);
  const response = await page.request.patch(`/api/tasks/${task.id}/status`, {
    headers: { "X-CSRF-Token": await token(page.request) },
    data: { status: "Completed" },
  });
  expect(response.status()).toBe(200);
}

function observeBulkDeletes(page: Page) {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (
      request.method() === "DELETE" &&
      new URL(request.url()).pathname === bulkPath
    )
      requests.push(request.url());
  });
  return requests;
}

const openTitle = "KAN-39-TC-001: Open the bulk confirmation by keyboard";
test(openTitle, details(openTitle), async ({ page, app }) => {
  const tasks = new TasksPage(page);
  await signIn(page, app.users[0]!);
  await createCompleted(page, "Completed fixture");
  await createTask(page.request, "Pending fixture");
  await page.reload();
  const clear = tasks.clearCompleted;
  await expect(clear).toBeEnabled();
  const deletes = observeBulkDeletes(page);

  await tasks.listHeading.focus();
  await page.keyboard.press("Tab");
  await expect(clear).toBeFocused();
  await page.keyboard.press("Enter");

  const dialog = tasks.bulkConfirmation;
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAccessibleDescription(
    /all your completed tasks will be permanently deleted/i,
  );
  await expect(
    dialog.getByRole("button", { name: "Cancel deletion", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    dialog.getByRole("button", { name: "Delete permanently", exact: true }),
  ).toBeFocused();
  expect(deletes).toHaveLength(0);
});

const confirmTitle = "KAN-39-TC-002: Confirm bulk deletion and verify reload";
test(confirmTitle, details(confirmTitle), async ({ page, app }) => {
  const tasks = new TasksPage(page);
  await signIn(page, app.users[0]!);
  await createCompleted(page, "First completed task");
  await createCompleted(page, "Second completed task");
  await createTask(page.request, "Keep this pending task");
  await page.reload();
  const first = tasks.taskHeading("First completed task");
  const second = tasks.taskHeading("Second completed task");
  const pending = tasks.taskHeading("Keep this pending task");
  await expect(first).toBeVisible();
  await expect(second).toBeVisible();
  await expect(pending).toBeVisible();
  const deletes = observeBulkDeletes(page);

  await tasks.clearCompleted.click();
  const dialog = tasks.bulkConfirmation;
  await dialog
    .getByRole("button", { name: "Delete permanently", exact: true })
    .click();
  await expect(dialog).toBeHidden();
  await expect(
    page.getByText("Completed tasks permanently deleted.", { exact: true }),
  ).toBeVisible();
  await expect(first).toHaveCount(0);
  await expect(second).toHaveCount(0);
  await expect(pending).toBeVisible();
  await expect(tasks.clearCompleted).toBeHidden();
  await expect(tasks.listHeading).toBeFocused();
  expect(deletes).toHaveLength(1);

  await page.reload();
  await expect(pending).toBeVisible();
  await expect(first).toHaveCount(0);
  await expect(second).toHaveCount(0);
  await expect(tasks.clearCompleted).toBeHidden();
});

const cancelTitle = "KAN-39-TC-003: Cancel or dismiss bulk confirmation";
test(cancelTitle, details(cancelTitle), async ({ page, app }) => {
  test.slow();
  const tasks = new TasksPage(page);
  await signIn(page, app.users[0]!);
  await createCompleted(page, "Keep this completed task");
  await createTask(page.request, "Keep this pending task");
  await page.reload();
  const completed = tasks.taskHeading("Keep this completed task");
  const pending = tasks.taskHeading("Keep this pending task");
  const clear = tasks.clearCompleted;
  const dialog = tasks.bulkConfirmation;
  const deletes = observeBulkDeletes(page);
  for (const dismissal of ["Cancel", "Escape"]) {
    await test.step(dismissal, async () => {
      await expect(completed).toBeVisible();
      await expect(pending).toBeVisible();
      await clear.click();
      await expect(dialog).toBeVisible();
      if (dismissal === "Cancel")
        await dialog
          .getByRole("button", { name: "Cancel deletion", exact: true })
          .click();
      else await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(clear).toBeFocused();
      expect(deletes).toHaveLength(0);
      await page.reload();
      await expect(completed).toBeVisible();
      await expect(pending).toBeVisible();
      expect(deletes).toHaveLength(0);
    });
  }
});

const unavailableTitle =
  "KAN-39-TC-004: Hide bulk deletion without owned completed tasks";
test(
  unavailableTitle,
  details(unavailableTitle),
  async ({ page, app, playwright }) => {
    const other = await playwright.request.newContext({ baseURL: app.url });
    try {
      await apiLogin(other, app.users[1]!);
      const task = await createTask(other, "Other owner's completed task");
      const response = await other.patch(`/api/tasks/${task.id}/status`, {
        headers: { "X-CSRF-Token": await token(other) },
        data: { status: "Completed" },
      });
      expect(response.status()).toBe(200);
      const tasks = new TasksPage(page);
      await signIn(page, app.users[0]!);
      await expect(tasks.clearCompleted).toBeHidden();

      await createTask(page.request, "Only pending task");
      await page.reload();
      await expect(tasks.taskHeading("Only pending task")).toBeVisible();
      await expect(tasks.clearCompleted).toBeHidden();
    } finally {
      await other.dispose();
    }
  },
);

const ownerTitle =
  "KAN-39-TC-005: Clear only the signed-in user's completed tasks";
test(ownerTitle, details(ownerTitle), async ({ page, app, browser }) => {
  const other = await browser.newPage({ baseURL: app.url });
  try {
    await apiLogin(other.request, app.users[1]!);
    await createCompleted(other, "C3");
    await createTask(other.request, "P2");
    const tasks = new TasksPage(page);
    await signIn(page, app.users[0]!);
    await createCompleted(page, "C1");
    await createCompleted(page, "C2");
    await createTask(page.request, "P1");
    await page.goto("/tasks");

    await expect(tasks.taskHeading("C1")).toBeVisible();
    await expect(tasks.taskHeading("C2")).toBeVisible();
    await expect(tasks.taskHeading("P1")).toBeVisible();
    const clear = tasks.clearCompleted;
    await expect(clear).toBeEnabled();
    await clear.click();
    const dialog = tasks.bulkConfirmation;
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleDescription(
      /all your completed tasks will be permanently deleted/i,
    );
    await dialog
      .getByRole("button", { name: "Delete permanently", exact: true })
      .click();
    await expect(tasks.taskHeading("C1")).toHaveCount(0);
    await expect(tasks.taskHeading("C2")).toHaveCount(0);
    await expect(tasks.taskHeading("P1")).toBeVisible();
    await expect(clear).toBeHidden();

    await page.reload();
    await expect(tasks.taskHeading("P1")).toBeVisible();
    await expect(tasks.taskHeading("C1")).toHaveCount(0);
    await expect(tasks.taskHeading("C2")).toHaveCount(0);

    await other.goto("/tasks");
    await expect(other.getByRole("article", { name: "C3" })).toContainText(
      "Medium priority · Completed",
    );
    await expect(other.getByRole("article", { name: "P2" })).toContainText(
      "Medium priority · Pending",
    );
  } finally {
    await other.close();
  }
});

const failureTitle =
  "KAN-39-TC-010: Keep tasks visible after a bulk deletion failure";
test(failureTitle, details(failureTitle), async ({ page, app }) => {
  const tasks = new TasksPage(page);
  await signIn(page, app.users[0]!);
  await createCompleted(page, "Keep after failure");
  await createTask(page.request, "Pending after failure");
  await page.reload();
  const completed = tasks.taskHeading("Keep after failure");
  const pending = tasks.taskHeading("Pending after failure");
  await expect(completed).toBeVisible();
  await expect(pending).toBeVisible();
  const pattern = "**/api/tasks/completed";
  await page.route(pattern, async (route) => {
    expect(route.request().method()).toBe("DELETE");
    await route.fulfill({
      status: 500,
      json: { error: { message: "Unable to delete completed tasks." } },
    });
  });

  await tasks.clearCompleted.click();
  await tasks.bulkConfirmation
    .getByRole("button", { name: "Delete permanently", exact: true })
    .click();
  await expect(tasks.status).toHaveText("Unable to delete completed tasks.");
  await expect(completed).toBeVisible();
  await expect(pending).toBeVisible();
  await expect(tasks.clearCompleted).toBeEnabled();

  await page.unroute(pattern);
  await page.reload();
  await expect(completed).toBeVisible();
  await expect(pending).toBeVisible();
});
