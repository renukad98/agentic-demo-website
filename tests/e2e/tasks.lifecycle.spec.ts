import { TasksPage } from "./pages/tasks.page.js";
import { taskCaseDetails } from "./story-cases.js";
import { test, expect, signIn, createTask } from "./fixtures.js";

test(
  "TM-TC-01/03/04/05/27: create, edit completed task, complete, reopen and confirm/cancel delete",
  taskCaseDetails("TM-TC-01/03/04/05/27:"),
  async ({ page, app }) => {
    // Five lifecycle cases share one session, and Playwright's configured slowMo adds up across the browser actions.
    test.slow();
    const tasks = new TasksPage(page);
    await test.step("Given a signed-in task owner", async () => {
      await signIn(page, app.users[0]!);
    });
    const card = tasks.cards.filter({
      has: tasks.taskHeading("Plan release"),
    });
    await test.step("When the owner creates a task, then it appears as pending", async () => {
      await tasks.title.fill("  Plan release  ");
      await tasks.description.fill(" first line\nsecond line ");
      await tasks.priority.selectOption("High");
      await tasks.dueDate.fill("2024-02-29");
      await tasks.createButton.click();
      await expect(card).toBeVisible();
      await expect(card).toContainText("High priority · Pending");
      await expect(card).toContainText("Due: 2024-02-29");
    });
    await test.step("When the owner completes the task, then it appears completed", async () => {
      await card.getByRole("button", { name: "Complete", exact: true }).click();
      await expect(card).toContainText("Completed");
    });
    await test.step("When the owner edits the completed task, then the changes appear", async () => {
      await card.getByRole("button", { name: "Edit", exact: true }).click();
      await tasks.description.fill("Changed while completed");
      await tasks.dueDate.fill("");
      await tasks.saveButton.click();
      await expect(card).toContainText("Changed while completed");
      await expect(card).toContainText("Completed");
      await expect(card).toContainText("No due date");
    });
    await test.step("When the owner reopens the task, then it stays pending after reload", async () => {
      await card.getByRole("button", { name: "Reopen", exact: true }).click();
      await expect(card).toContainText("Pending");
      await page.reload();
      await expect(card).toContainText("Pending");
    });
    await test.step("When the owner cancels and then confirms deletion, then the task stays absent after reload", async () => {
      await card.getByRole("button", { name: "Delete", exact: true }).click();
      await expect(tasks.deleteDialog).toBeVisible();
      await tasks.cancelDeletion.click();
      await expect(card).toBeVisible();
      await card.getByRole("button", { name: "Delete", exact: true }).click();
      await tasks.confirmDeletion.click();
      await expect(tasks.emptyState).toBeVisible();
      await page.reload();
      await expect(tasks.cards).toHaveCount(0);
    });
  },
);

test(
  "TM-TC-01/02/28: defaults, identical titles and server-ordered list survive reload",
  taskCaseDetails("TM-TC-01/02/28:"),
  async ({ page, app }) => {
    const tasks = new TasksPage(page);
    await signIn(page, app.users[0]!);
    const first = await createTask(page.request, "Same title");
    const second = await createTask(page.request, "Same title");
    expect(first.id).not.toBe(second.id);
    expect(first.priority).toBe("Medium");
    expect(first.status).toBe("Pending");
    expect(first.dueDate).toBeNull();
    await createTask(page.request, "Newest entry");
    await page.reload();
    await expect(tasks.cards).toHaveCount(3);
    await expect(tasks.cards.first()).toContainText("Newest entry");
    await expect(tasks.cards.filter({ hasText: "Same title" })).toHaveCount(2);
    await expect(tasks.searchBox).toHaveValue("");
  },
);

test(
  "TM-TC-06/07/10/20: field feedback retains input and date-only display",
  taskCaseDetails("TM-TC-06/07/10/20:"),
  async ({ page, app }) => {
    const tasks = new TasksPage(page);
    await signIn(page, app.users[0]!);
    await tasks.title.fill("   ");
    await tasks.createButton.click();
    await expect(tasks.title).toHaveAttribute("aria-invalid", "true");
    await expect(
      page.getByText("Enter a task title.", { exact: true }),
    ).toBeVisible();
    await tasks.title.fill("a".repeat(200));
    await tasks.description.fill("d".repeat(2000));
    await tasks.dueDate.fill("2000-02-29");
    await tasks.createButton.click();
    await expect(tasks.cards).toContainText("Due: 2000-02-29");
    await expect(tasks.cards.getByRole("heading")).toHaveText("a".repeat(200));
  },
);
