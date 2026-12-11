import { test } from "node:test";
import assert from "node:assert/strict";
import { parseDateRange } from "../lib/date-range.js";

const now = new Date(2026, 2, 1); // March 1, 2026, local time

test("GAQL presets use DURING", () => {
  assert.equal(parseDateRange("last_30_days", now).clause, "DURING LAST_30_DAYS");
  assert.equal(parseDateRange(undefined, now).clause, "DURING LAST_30_DAYS");
});

test("LAST_90_DAYS becomes 90 explicit days ending yesterday", () => {
  const r = parseDateRange("LAST_90_DAYS", now);
  assert.equal(r.clause, "BETWEEN '2025-12-01' AND '2026-02-28'");
  assert.equal(r.params.dateRange, "LAST_90_DAYS");
});

test("custom ranges and bad input", () => {
  assert.equal(parseDateRange("2026-01-01,2026-01-31").clause, "BETWEEN '2026-01-01' AND '2026-01-31'");
  assert.throws(() => parseDateRange("NEXT_WEEK"), /Unknown date range/);
  assert.throws(() => parseDateRange("TODAY' OR 1=1"), /Unknown date range/);
});
