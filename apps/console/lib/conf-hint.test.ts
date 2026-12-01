import assert from "node:assert/strict";
import test from "node:test";
import { isInvalidConfidence, isLowConfidence, lowConfidenceHint } from "./conf-hint.ts";

test("flags waiting referrals with confidence under 70%", () => {
  assert.equal(isLowConfidence(69, "awaiting_review"), true);
  assert.equal(isLowConfidence(0, "awaiting_review"), true);
  assert.equal(lowConfidenceHint(55, "awaiting_review"), "Check the PDF — low read confidence");
});

test("does not flag referrals at or above 70% or outside awaiting_review", () => {
  assert.equal(isLowConfidence(70, "awaiting_review"), false);
  assert.equal(isLowConfidence(94, "awaiting_review"), false);
  assert.equal(isLowConfidence(40, "complete"), false);
  assert.equal(isLowConfidence(40, "extracting"), false);
  assert.equal(lowConfidenceHint(70, "awaiting_review"), "");
  assert.equal(lowConfidenceHint(null, "awaiting_review"), "");
});

test("detects malformed confidence values", () => {
  assert.equal(isInvalidConfidence(null), false);
  assert.equal(isInvalidConfidence(undefined), false);
  assert.equal(isInvalidConfidence(0), false);
  assert.equal(isInvalidConfidence(100), false);
  assert.equal(isInvalidConfidence(-1), true);
  assert.equal(isInvalidConfidence(101), true);
  assert.equal(isInvalidConfidence(Number.NaN), true);
  assert.equal(isLowConfidence(-5, "awaiting_review"), false);
});
