export interface WaitingTimestampRow {
  id: string;
  status: string;
  patientName?: string | null;
  createdAt?: string;
}

export interface OldestWaiting {
  id: string;
  patientName: string | null;
  ageMs: number;
}

function parseTimestamp(createdAt: string | undefined): number | null {
  if (!createdAt) return null;
  const ms = Date.parse(createdAt);
  return Number.isFinite(ms) ? ms : null;
}

export function hasUnreadableWaitingTimestamp(rows: readonly WaitingTimestampRow[]): boolean {
  return rows.some(
    (row) => row.status === "awaiting_review" && !row.id.startsWith("tmp-") && Boolean(row.createdAt) && parseTimestamp(row.createdAt) === null,
  );
}

export function oldestWaiting(rows: readonly WaitingTimestampRow[], now: number): OldestWaiting | null {
  let winner: { id: string; patientName: string | null; createdMs: number } | null = null;
  for (const row of rows) {
    if (row.status !== "awaiting_review" || row.id.startsWith("tmp-")) continue;
    const createdMs = parseTimestamp(row.createdAt);
    if (createdMs === null) continue;
    if (!winner || createdMs < winner.createdMs) {
      winner = { id: row.id, patientName: row.patientName ?? null, createdMs };
    }
  }
  if (!winner) return null;
  return {
    id: winner.id,
    patientName: winner.patientName,
    ageMs: Math.max(0, now - winner.createdMs),
  };
}

export function formatWaitDuration(ageMs: number): string {
  const minutes = Math.floor(Math.max(0, ageMs) / 60_000);
  if (minutes < 1) return "<1m";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remMinutes = minutes % 60;
  if (hours < 24) return remMinutes > 0 ? `${hours}h ${remMinutes}m` : `${hours}h`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`;
}
