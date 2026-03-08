/**
 * Get today's date as YYYY-MM-DD
 */
export function getTodayString(): string {
  return new Date().toISOString().split("T")[0];
}

/**
 * Get date string for N days ago
 */
export function getDateNDaysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

/**
 * Get last N days as date strings, oldest first
 */
export function getLastNDays(n: number): string[] {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    days.push(getDateNDaysAgo(i));
  }
  return days;
}

/**
 * Calculate current streak (consecutive days ending today or yesterday)
 */
export function calculateStreak(completions: string[]): number {
  if (completions.length === 0) return 0;

  const completionSet = new Set(completions);
  const today = getTodayString();

  // Check if today or yesterday has a completion as starting point
  let current = today;
  if (!completionSet.has(current)) {
    // Try yesterday
    const yesterday = getDateNDaysAgo(1);
    if (!completionSet.has(yesterday)) return 0;
    current = yesterday;
  }

  let streak = 0;
  const d = new Date(current);

  while (true) {
    const dateStr = d.toISOString().split("T")[0];
    if (!completionSet.has(dateStr)) break;
    streak++;
    d.setDate(d.getDate() - 1);
  }

  return streak;
}

/**
 * Get short day label (M, T, W, T, F, S, S)
 */
export function getDayLabel(dateStr: string): string {
  const date = new Date(`${dateStr}T12:00:00`);
  return ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"][date.getDay()];
}

/**
 * Format date as "March 8"
 */
export function formatDateFriendly(dateStr: string): string {
  const date = new Date(`${dateStr}T12:00:00`);
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric" });
}

/**
 * Calculate 30-day completion rate (0–100)
 */
export function getCompletionRate(completions: string[]): number {
  const last30 = getLastNDays(30);
  const set = new Set(completions);
  const count = last30.filter((d) => set.has(d)).length;
  return Math.round((count / 30) * 100);
}
