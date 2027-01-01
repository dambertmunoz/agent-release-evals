import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { review } from "./skills/release-review/review.mjs";

function fixture() {
  const data = JSON.parse(readFileSync(new URL("./examples/stale.json", import.meta.url), "utf8"));
  data.reports.android.revision = "812";
  return data;
}

test("matching evidence allows human review only", () => {
  assert.deepEqual(review(fixture()), { decision: "review", issues: [] });
});

for (const [name, component, change, reason] of [
  ["failed iOS", "ios", { status: "failed" }, "not_passed"],
  ["stale Android", "android", { revision: "811" }, "wrong_revision"],
  ["missing Android", "android", null, "missing"],
  ["missing API contract", "api", null, "missing"],
  ["failed API contract", "api", { status: "failed" }, "not_passed"],
  ["pending API contract", "api", { status: "pending" }, "not_passed"],
]) {
  test(name, () => {
    const data = fixture();
    if (change) Object.assign(data.reports[component], change);
    else delete data.reports[component];
    const result = review(data);
    assert.equal(result.decision, "stop");
    assert.deepEqual(result.issues.map(i => [i.component, i.reason]), [[component, reason]]);
  });
}

test("missing candidate identifiers and absent evidence fail closed", () => {
  assert.equal(review({}).issues.length, 3);
  const data = fixture();
  delete data.candidate.ios;
  delete data.reports.ios.revision;
  assert.equal(review(data).issues[0].reason, "unknown_candidate");
});
