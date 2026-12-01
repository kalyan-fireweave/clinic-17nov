import assert from "node:assert/strict";
import test from "node:test";
import { formatWaitDuration, hasUnreadableWaitingTimestamp, oldestWaiting } from "./review-oldest.ts";

const NOW = Date.parse("2026-12-01T12:00:00.000Z");

const rows = [
  { id: "a", status: "complete", patientName: "Done Patient", createdAt: "2026-12-01T06:00:00.000Z" },
  { id: "b", status: "awaiting_review", patientName: "Newer Patient", createdAt: "2026-12-01T11:30:00.000Z" },
  { id: "tmp-1", status: "awaiting_review", patientName: "Temp Row", createdAt: "2026-12-01T07:00:00.000Z" },
  { id: "c", status: "awaiting_review", patientName: "Oldest Patient", createdAt: "2026-12-01T09:45:00.000Z" },
  { id: "d", status: "awaiting_review", patientName: "Tied Patient", createdAt: "2026-12-01T09:45:00.000Z" },
];

test("picks the earliest awaiting_review referral, ignoring completed and tmp rows", () => {
  assert.deepEqual(oldestWaiting(rows, NOW), {
    id: "c",
    patientName: "Oldest Patient",
    ageMs: 2 * 60 * 60_000 + 15 * 60_000,
  });
});

test("returns null when no awaiting_review referral has a valid timestamp", () => {
  assert.equal(oldestWaiting([{ id: "a", status: "complete", createdAt: "2026-12-01T06:00:00.000Z" }], NOW), null);
  assert.equal(oldestWaiting([], NOW), null);
});

test("flags malformed createdAt timestamps on waiting referrals", () => {
  assert.equal(hasUnreadableWaitingTimestamp(rows), false);
  assert.equal(hasUnreadableWaitingTimestamp([{ id: "bad", status: "awaiting_review", createdAt: "not-a-date" }]), true);
  assert.equal(hasUnreadableWaitingTimestamp([{ id: "done", status: "complete", createdAt: "not-a-date" }]), false);
});

test("formats wait durations concisely", () => {
  assert.equal(formatWaitDuration(15_000), "<1m");
  assert.equal(formatWaitDuration(14 * 60_000), "14m");
  assert.equal(formatWaitDuration(2 * 60 * 60_000 + 15 * 60_000), "2h 15m");
  assert.equal(formatWaitDuration(27 * 60 * 60_000), "1d 3h");
});
