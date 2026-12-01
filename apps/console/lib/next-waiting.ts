type QueueRow = { id: string; status: string };

export type QueuePosition = {
  index: number;
  total: number;
  prev: string | null;
  next: string | null;
};

// The referrals staff can review right now, in the order the inbox shows them.
export function waitingQueue<T extends QueueRow>(rows: readonly T[]): T[] {
  return rows.filter((row) => row.status === "awaiting_review" && !row.id.startsWith("tmp-"));
}

// Where `openId` sits in the waiting queue, or null when it is not waiting (or hidden by a filter).
export function queuePosition(rows: readonly QueueRow[], openId: string): QueuePosition | null {
  const queue = waitingQueue(rows);
  const index = queue.findIndex((row) => row.id === openId);
  if (index === -1) return null;
  return {
    index,
    total: queue.length,
    prev: index > 0 ? queue[index - 1].id : null,
    next: index < queue.length - 1 ? queue[index + 1].id : null,
  };
}
