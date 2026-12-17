const CACHE_TTL_MS = 5 * 60 * 1000;

const timezoneCache = new Map<
  string,
  { timezone: string; timestamp: number }
>();

/** Return a cached admin timezone if fresh, otherwise null. */
export function getCachedTimezone(adminId: string): string | null {
  const cached = timezoneCache.get(adminId);
  if (!cached) return null;
  if (Date.now() - cached.timestamp >= CACHE_TTL_MS) {
    timezoneCache.delete(adminId);
    return null;
  }
  return cached.timezone;
}

/** Store an admin's resolved timezone in the in-memory TTL cache. */
export function setCachedTimezone(adminId: string, timezone: string): void {
  timezoneCache.set(adminId, { timezone, timestamp: Date.now() });
}

/** Invalidate a cached admin timezone after an admin updates their setting. */
export function invalidateCachedTimezone(adminId: string): void {
  timezoneCache.delete(adminId);
}

