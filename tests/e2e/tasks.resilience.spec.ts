import { TasksPage } from "./pages/tasks.page.js";
import { taskCaseDetails } from "./story-cases.js";
import { test, expect, signIn, createTask } from "./fixtures.js";

test(
  "TM-TC-20/22: loading and failure states support explicit retry",
  taskCaseDetails("TM-TC-20/22:"),
  async ({ page, app }) => {
    const tasks = new TasksPage(page);
    await signIn(page, app.users[0]!);
    let release!: () => void;
    const hold = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("**/api/tasks", async (route) => {
      if (route.request().method() === "GET") {
        await hold;
        await route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({ error: { message: "Please retry later." } }),
        });
      } else await route.continue();
    });
    await tasks.refreshButton.click();
    await expect(
      page.getByText("Loading your tasks…", { exact: true }),
    ).toBeVisible();
    release();
    await expect(tasks.status).toContainText("Unable to load tasks");
    await page.unroute("**/api/tasks");
    await tasks.refreshButton.click();
    await expect(tasks.emptyState).toBeVisible();
  },
);

test(
  "TM-TC-22: Create stays disabled in flight and does not duplicate requests",
  taskCaseDetails("TM-TC-22:"),
  async ({ page, app }) => {
    const tasks = new TasksPage(page);
    await signIn(page, app.users[0]!);
    let posts = 0;
    let release!: () => void;
    const hold = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("**/api/tasks", async (route) => {
      if (route.request().method() === "POST") {
        posts++;
        await hold;
      }
      await route.continue();
    });
    await tasks.title.fill("Only one");
    const create = tasks.createButton;
    await create.click();
    await expect(create).toBeDisabled();
    await page.locator("#task-form").dispatchEvent("submit");
    expect(posts).toBe(1);
    release();
    await expect(tasks.cards).toHaveCount(1);
    await expect(create).toBeEnabled();
    expect(posts).toBe(1);
  },
);

test(
  "TM-TC-22: uncertain committed creation gives guidance, and expired sessions clear tasks",
  taskCaseDetails("TM-TC-22:"),
  async ({ page, app, context }) => {
    const tasks = new TasksPage(page);
    await signIn(page, app.users[0]!);
    let posts = 0;
    await page.route("**/api/tasks", async (route) => {
      if (route.request().method() === "POST") {
        posts++;
        await route.fetch();
        await route.abort("failed");
      } else await route.continue();
    });
    await tasks.title.fill("Committed before connection loss");
    await tasks.createButton.click();
    await expect(tasks.status).toContainText(
      "Check your task list before retrying",
    );
    expect(posts).toBe(1);
    await page.unroute("**/api/tasks");
    await tasks.refreshButton.click();
    await expect(tasks.cards).toHaveCount(1);
    await createTask(page.request, "Clear this private content");
    await context.clearCookies();
    await tasks.refreshButton.click();
    await expect(tasks.cards).toHaveCount(0);
    await expect(
      page.getByRole("link", { name: "Log in again", exact: true }),
    ).toBeVisible();
    await expect(page.locator("#task-workspace")).not.toBeVisible();
  },
);

test(
  "TM-TC-22: malformed success after committed create requires reconciliation",
  taskCaseDetails("TM-TC-22:"),
  async ({ page, app }) => {
    const tasks = new TasksPage(page);
    await signIn(page, app.users[0]!);
    let posts = 0;
    await page.route("**/api/tasks", async (route) => {
      if (route.request().method() === "POST") {
        posts++;
        await route.fetch();
        await route.fulfill({
          status: 201,
          contentType: "application/json",
          body: "{",
        });
      } else await route.continue();
    });
    await tasks.title.fill("Unreadable confirmed response");
    await tasks.createButton.click();
    await expect(tasks.status).toContainText(
      "Check your task list before retrying",
    );
    expect(posts).toBe(1);
    await page.unroute("**/api/tasks");
    await tasks.refreshButton.click();
    await expect(tasks.cards).toHaveCount(1);
  },
);

test(
  "TM-TC-22: expired session on cached-CSRF mutation clears data without replay",
  taskCaseDetails("TM-TC-22:"),
  async ({ page, app, context }) => {
    const tasks = new TasksPage(page);
    await signIn(page, app.users[0]!);
    await tasks.title.fill("Private task before expiry");
    await tasks.createButton.click();
    await expect(tasks.cards).toHaveCount(1);
    await context.clearCookies();
    let mutations = 0;
    page.on("request", (request) => {
      if (request.url().endsWith("/status")) mutations++;
    });
    await tasks.cards
      .getByRole("button", { name: "Complete", exact: true })
      .click();
    await expect(
      page.getByRole("link", { name: "Log in again", exact: true }),
    ).toBeVisible();
    await expect(tasks.cards).toHaveCount(0);
    expect(mutations).toBe(1);
  },
);
