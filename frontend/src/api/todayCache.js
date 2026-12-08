export const TODAY_CACHE_PREFIX = 'smartfarm_today_cache_';

function getCacheKey(userId) {
  if (userId === null || userId === undefined || userId === '') {
    return null;
  }
  return `${TODAY_CACHE_PREFIX}${userId}`;
}

export function saveTodayCache(userId, data) {
  const key = getCacheKey(userId);
  if (!key || !data) return;
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        data,
        updatedAt: new Date().toISOString(),
      })
    );
  } catch {
    // ignore storage quota errors
  }
}

export function readTodayCache(userId) {
  const key = getCacheKey(userId);
  if (!key) return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.data) return null;
    return {
      data: parsed.data,
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return null;
  }
}

export function clearAllTodayCaches() {
  try {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(TODAY_CACHE_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore storage errors
  }
}
