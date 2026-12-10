import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { JSDOM } from "jsdom";
// @ts-expect-error The frontend deliberately uses vanilla JavaScript.
import { initHomepageSlider } from "../../public/js/homepageSlider.js";

function setup(reduced = false) {
  const dom = new JSDOM(readFileSync("public/index.html", "utf8"));
  const { document, EventTarget } = dom.window;
  const root = document.querySelector<HTMLElement>("[data-homepage-slider]")!;
  const motion = Object.assign(new EventTarget(), { matches: reduced });
  let tick: (() => void) | undefined;
  let delay: number | undefined;
  initHomepageSlider(root, {
    reducedMotion: motion,
    clock: {
      setInterval(callback: () => void, interval: number) {
        tick = callback;
        delay = interval;
        return 1;
      },
      clearInterval() {
        tick = undefined;
      },
    },
  });
  return {
    close: () => dom.window.close(),
    firstSlideAction: () =>
      root.querySelector<HTMLAnchorElement>("[data-slider-slide] a")!,
    outsideAction: () =>
      document.querySelector<HTMLAnchorElement>("#home-actions a")!,
    focused: () => document.activeElement,
    tick: () => tick?.(),
    delay: () => delay,
    active: () =>
      [...root.querySelectorAll<HTMLElement>("[data-slider-slide]")].findIndex(
        (slide) => !slide.hidden,
      ),
    current: () =>
      [...root.querySelectorAll("[data-slider-dot]")].findIndex(
        (dot) => dot.getAttribute("aria-current") === "true",
      ),
    control: (name: string) =>
      root.querySelector<HTMLButtonElement>(`[data-slider-${name}]`)!,
  };
}

test("homepage slider synchronizes visibility and pagination in both directions", () => {
  const slider = setup();
  try {
    assert.equal(slider.delay(), 5000);
    slider.control("previous").click();
    assert.equal(slider.active(), 2);
    assert.equal(slider.current(), 2);
    slider.tick();
    assert.equal(slider.active(), 0);
    assert.equal(slider.current(), 0);
  } finally {
    slider.close();
  }
});

test("homepage slider waits for explicit resume after focus enters", () => {
  const slider = setup(true);
  try {
    slider.tick();
    assert.equal(slider.active(), 0);
    slider.control("toggle").click();
    slider.tick();
    assert.equal(slider.active(), 1);
    slider.control("next").focus();
    slider.tick();
    assert.equal(slider.active(), 1);
    assert.equal(slider.control("toggle").textContent, "Resume");
  } finally {
    slider.close();
  }
});

test("homepage slider pauses on an active slide action until explicit resume", () => {
  const slider = setup();
  try {
    const toggle = slider.control("toggle");
    toggle.focus();
    toggle.click();

    const action = slider.firstSlideAction();
    action.focus();
    slider.tick();
    assert.equal(slider.focused(), action);
    assert.equal(slider.active(), 0);
    assert.equal(slider.current(), 0);
    assert.equal(toggle.textContent, "Resume");

    slider.outsideAction().focus();
    slider.tick();
    assert.equal(slider.active(), 0);

    toggle.focus();
    toggle.click();
    assert.equal(slider.delay(), 5000);
    slider.tick();
    assert.equal(slider.active(), 1);
    assert.equal(slider.current(), 1);
  } finally {
    slider.close();
  }
});
