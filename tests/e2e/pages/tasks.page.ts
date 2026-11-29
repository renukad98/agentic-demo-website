import type { Page } from "@playwright/test";

export class TasksPage {
  readonly title;
  readonly description;
  readonly priority;
  readonly dueDate;
  readonly createButton;
  readonly saveButton;
  readonly cards;
  readonly listHeading;
  readonly searchBox;
  readonly deleteDialog;
  readonly cancelDeletion;
  readonly confirmDeletion;
  readonly emptyState;
  readonly clearCompleted;
  readonly bulkConfirmation;
  readonly status;
  readonly refreshButton;

  constructor(private readonly page: Page) {
    this.title = page.getByLabel("Task title", { exact: true });
    this.description = page.getByLabel("Description (optional)");
    this.priority = page.getByLabel("Priority", { exact: true });
    this.dueDate = page.getByLabel("Due date (optional)");
    this.createButton = page.getByRole("button", {
      name: "Create task",
      exact: true,
    });
    this.saveButton = page.getByRole("button", {
      name: "Save changes",
      exact: true,
    });
    this.cards = page.getByRole("article");
    this.listHeading = page.getByRole("heading", {
      name: "Your task list",
      exact: true,
    });
    this.searchBox = page.getByRole("searchbox", {
      name: "Search tasks by title",
    });
    this.deleteDialog = page.getByRole("dialog", {
      name: "Permanently delete task?",
    });
    this.cancelDeletion = page.getByRole("button", {
      name: "Cancel deletion",
      exact: true,
    });
    this.confirmDeletion = page.getByRole("button", {
      name: "Delete permanently",
      exact: true,
    });
    this.emptyState = page.getByText("No tasks yet.", { exact: false });
    this.clearCompleted = page.getByRole("button", {
      name: "Clear completed tasks",
      exact: true,
    });
    this.bulkConfirmation = page.getByRole("dialog", {
      name: "Clear completed tasks?",
      exact: true,
    });
    this.status = page.locator("#task-status");
    this.refreshButton = page.getByRole("button", {
      name: "Refresh tasks",
      exact: true,
    });
  }

  taskHeading(title: string) {
    return this.page.getByRole("heading", { name: title, exact: true });
  }
}
