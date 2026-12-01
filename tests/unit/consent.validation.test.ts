import { test } from "node:test";
import assert from "node:assert/strict";
// @ts-expect-error Browser module is intentionally plain JavaScript.
import { validConsent } from "../../public/js/cookieConsent.js";

test("consent requires explicit categories, matching version, and fresh timestamp", () => {
  const record = {
    necessary: true,
    functional: false,
    analytics: false,
    marketing: false,
    version: "1.0",
    timestamp: new Date().toISOString(),
  };
  assert.equal(validConsent(null), false);
  assert.equal(validConsent(record), true);
  assert.equal(validConsent({ ...record, version: "old" }), false);
  assert.equal(validConsent({ ...record, necessary: false }), false);
  assert.equal(validConsent({ ...record, timestamp: "2020-01-01" }), false);
  assert.equal(validConsent({ ...record, analytics: undefined }), false);
  assert.equal(
    validConsent({
      ...record,
      functional: true,
      analytics: true,
      marketing: true,
    }),
    true,
  );
});
