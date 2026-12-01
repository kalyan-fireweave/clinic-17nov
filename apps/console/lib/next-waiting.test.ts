import assert from "node:assert/strict";
import test from "node:test";
import { queuePosition, waitingQueue } from "./next-waiting.ts";

const rows = [
  { id: "a", status: "awaiting_review" },
  { id: "b", status: "complete" },
  { id: "c", status: "awaiting_review" },
  { id: "tmp-x", status: "awaiting_review" },
  { id: "d", status: "awaiting_review" },
];

test("queues only referrals that are ready for review, in inbox order", () => {
  assert.deepEqual(waitingQueue(rows).map((row) => row.id), ["a", "c", "d"]);
});

test("finds the previous and next waiting referral", () => {
  assert.deepEqual(queuePosition(rows, "c"), { index: 1, total: 3, prev: "a", next: "d" });
  assert.deepEqual(queuePosition(rows, "a"), { index: 0, total: 3, prev: null, next: "c" });
  assert.deepEqual(queuePosition(rows, "d"), { index: 2, total: 3, prev: "c", next: null });
});

test("returns null when the open referral is not waiting or not listed", () => {
  assert.equal(queuePosition(rows, "b"), null);
  assert.equal(queuePosition(rows, "missing"), null);
  assert.equal(queuePosition([], "a"), null);
});
