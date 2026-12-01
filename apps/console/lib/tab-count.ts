const PREFIX = /^\(\d+\+?\)\s+/;

export function isValidTabCount(count: unknown): count is number {
  return typeof count === "number" && Number.isInteger(count) && count >= 0;
}

export function stripTabCount(title: string): string {
  return title.replace(PREFIX, "");
}

export function tabTitle(base: string, count: number): string {
  const clean = stripTabCount(base);
  if (!isValidTabCount(count) || count === 0) return clean;
  return `(${count > 99 ? "99+" : count}) ${clean}`;
}
