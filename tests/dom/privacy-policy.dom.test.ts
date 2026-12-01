import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { JSDOM } from "jsdom";
// @ts-expect-error The frontend deliberately uses vanilla JavaScript.
import { initPrivacyPolicy } from "../../public/js/privacyPolicy.js";

test("Privacy Policy opens, contains focus, closes, and reopens with notice copy", async (t) => {
  const { window } = new JSDOM('<a href="/privacy">Privacy Policy</a>', {
    url: "http://localhost/",
  });
  t.after(() => window.close());
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new window.Event("close"));
  };
  t.mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(
        readFileSync(new URL("../../public/privacy.html", import.meta.url)),
      ),
  );

  const link = window.document.querySelector("a")!;
  initPrivacyPolicy(link);
  const dialog = window.document.querySelector("dialog")!;
  const close = dialog.querySelector("button")!;
  const copy = dialog.querySelector<HTMLElement>('[role="region"]')!;
  assert.equal(dialog.open, false);
  assert.equal(
    dialog.querySelector("#privacy-policy-title")?.textContent,
    "Privacy Policy",
  );
  link.focus();
  link.click();
  assert.equal(dialog.open, true);
  assert.equal(window.document.activeElement, close);
  await new Promise<void>((resolve) => setImmediate(resolve));
  assert.ok(copy.textContent?.includes("Information we hold"));

  close.dispatchEvent(
    new window.KeyboardEvent("keydown", {
      key: "Tab",
      bubbles: true,
      cancelable: true,
    }),
  );
  assert.equal(window.document.activeElement, copy);
  copy.dispatchEvent(
    new window.KeyboardEvent("keydown", {
      key: "Tab",
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    }),
  );
  assert.equal(window.document.activeElement, close);

  // Simulate the browser's native dialog dismissal, which JSDOM does not implement.
  assert.equal(close.form?.getAttribute("method"), "dialog");
  dialog.close();
  assert.equal(dialog.open, false);
  assert.equal(window.document.activeElement, link);
  link.click();
  assert.equal(dialog.open, true);
  assert.equal(window.document.querySelectorAll("dialog").length, 1);
  assert.equal(window.document.activeElement, close);
});

test("Privacy Policy provides a direct notice link when loading fails", async (t) => {
  const { window } = new JSDOM('<a href="/privacy">Privacy Policy</a>', {
    url: "http://localhost/",
  });
  t.after(() => window.close());
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 503 }),
  );
  const link = window.document.querySelector("a")!;
  initPrivacyPolicy(link);
  link.click();
  await new Promise<void>((resolve) => setImmediate(resolve));
  const fallback = window.document.querySelector("dialog a");
  assert.equal(fallback?.textContent, "Read the Privacy Notice");
  assert.equal(fallback?.getAttribute("href"), link.href);
});
