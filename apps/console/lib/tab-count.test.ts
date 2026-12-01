import assert from "node:assert/strict";
import test from "node:test";
import { isValidTabCount, stripTabCount, tabTitle } from "./tab-count.ts";

test("prefixes the title with the waiting count", () => {
  assert.equal(tabTitle("Clinic OS", 3), "(3) Clinic OS");
});

test("drops the prefix when nothing is waiting", () => {
  assert.equal(tabTitle("Clinic OS", 0), "Clinic OS");
  assert.equal(tabTitle("(3) Clinic OS", 0), "Clinic OS");
});

test("replaces an existing prefix instead of stacking", () => {
  assert.equal(tabTitle("(3) Clinic OS", 5), "(5) Clinic OS");
  assert.equal(stripTabCount("(99+) Clinic OS"), "Clinic OS");
});

test("caps large counts at 99+", () => {
  assert.equal(tabTitle("Clinic OS", 99), "(99) Clinic OS");
  assert.equal(tabTitle("Clinic OS", 100), "(99+) Clinic OS");
});

test("detects counts that are not whole non-negative numbers", () => {
  assert.equal(isValidTabCount(0), true);
  assert.equal(isValidTabCount(12), true);
  assert.equal(isValidTabCount(-1), false);
  assert.equal(isValidTabCount(1.5), false);
  assert.equal(isValidTabCount(Number.NaN), false);
  assert.equal(isValidTabCount("3"), false);
  assert.equal(tabTitle("Clinic OS", Number.NaN), "Clinic OS");
});
