import assert from "node:assert/strict";
import test from "node:test";
// @ts-expect-error The frontend deliberately uses vanilla JavaScript.
import * as slider from "../../public/js/homepageSlider.js";

const { ROTATION_INTERVAL, wrapSlide } = slider;

test("homepage slider wraps forward and backward across three slides", () => {
  assert.equal(wrapSlide(3, 3), 0);
  assert.equal(wrapSlide(-1, 3), 2);
  assert.equal(wrapSlide(1, 3), 1);
});

test("homepage slider uses a five-second rotation interval", () => {
  assert.equal(ROTATION_INTERVAL, 5000);
});
