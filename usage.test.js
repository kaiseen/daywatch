import test from "node:test";
import assert from "node:assert/strict";
import { clean, totals } from "./usage.js";
const row = {
  service: " Search ",
  date: "2026-11-01",
  requests: 10,
  errors: 1,
};
test("first valid service-day wins regardless of case", () => {
  assert.deepEqual(clean([row, { ...row, service: "SEARCH", errors: 4 }]), {
    rows: [{ ...row, service: "search" }],
    invalid: 0,
    duplicates: 0,
    conflicts: 1,
  });
});
test("invalid dates and impossible counts are excluded", () => {
  const bad = [
    { date: "2026-11-31" },
    { errors: -1 },
    { errors: 11 },
    { requests: null },
    { requests: 2.5 },
    { service: " " },
  ];
  assert.equal(clean(bad.map((change) => ({ ...row, ...change }))).invalid, 6);
});
test("rate is weighted by traffic", () => {
  assert.equal(totals([row, { requests: 90, errors: 0 }]).rate, 1);
});
test("zero traffic has no rate", () => {
  assert.equal(totals([{ requests: 0, errors: 0 }]).rate, null);
});
import { readFileSync } from "node:fs";
test("October snapshot reconciles without guessing the missing gateway record", () => {
  const { rows, duplicates, conflicts } = clean(
    JSON.parse(readFileSync("service-usage.json")),
  );
  assert.equal(duplicates, 1);
  assert.equal(conflicts, 1);
  assert.equal(rows.length, 239);
  assert.equal(totals(rows).requests, 44229319);
  assert.equal(totals(rows).errors, 167518);
  assert.equal(rows.filter((r) => r.service === "web-gateway").length, 29);
});
