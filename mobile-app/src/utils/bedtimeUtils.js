// Pure utility helpers for RhymeTime bedtime library, playback queues, and timers.
// All functions safely handle empty arrays, missing fields, and invalid inputs.

function toSafeArray(recordings) {
  return Array.isArray(recordings)
    ? recordings.filter((item) => item && typeof item === "object")
    : [];
}

function getSafeTimestamp(dateValue) {
  if (!dateValue) return 0;
  const ts = new Date(dateValue).getTime();
  return Number.isFinite(ts) ? ts : 0;
}

/**
 * Sort recordings by createdAt date.
 * @param {Array} recordings
 * @param {"desc"|"asc"} order - Defaults to "desc" (newest first).
 */
export function sortRecordingsByDate(recordings, order = "desc") {
  const safe = toSafeArray(recordings);
  return [...safe].sort((a, b) => {
    const diff = getSafeTimestamp(b.createdAt) - getSafeTimestamp(a.createdAt);
    return order === "asc" ? -diff : diff;
  });
}

/**
 * Group recordings into an object keyed by contentType.
 */
export function groupRecordingsByType(recordings) {
  const safe = toSafeArray(recordings);
  return safe.reduce((groups, item) => {
    const key =
      typeof item.contentType === "string" && item.contentType.trim()
        ? item.contentType.trim().toLowerCase()
        : "other";
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
    return groups;
  }, {});
}

/**
 * Return only recordings marked as favorite.
 */
export function getFavoriteRecordings(recordings) {
  return toSafeArray(recordings).filter((item) => item.isFavorite === true);
}

/**
 * Return recordings matching a given contentType ("all" returns all valid items).
 */
export function getRecordingsByType(recordings, type) {
  const safe = toSafeArray(recordings);
  if (!type || typeof type !== "string" || type.trim().toLowerCase() === "all") {
    return safe;
  }
  const normalized = type.trim().toLowerCase();
  return safe.filter(
    (item) =>
      typeof item.contentType === "string" &&
      item.contentType.trim().toLowerCase() === normalized
  );
}

/**
 * Format a recording duration in seconds as "m:ss".
 */
export function formatRecordingDuration(seconds) {
  const num = Number(seconds);
  if (!Number.isFinite(num) || num <= 0) return "0:00";
  const total = Math.floor(num);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

/**
 * Build a calm bedtime playback queue.
 * Prioritizes favorites when prioritizeFavorites is true, then sorts newest first.
 */
export function buildBedtimeQueue(
  recordings,
  { type = "all", favoritesOnly = false, prioritizeFavorites = true } = {}
) {
  let list = getRecordingsByType(recordings, type);
  if (favoritesOnly) {
    list = getFavoriteRecordings(list);
  }
  list = sortRecordingsByDate(list, "desc");

  if (!prioritizeFavorites || favoritesOnly) {
    return list;
  }

  const favorites = list.filter((item) => item.isFavorite === true);
  const others = list.filter((item) => item.isFavorite !== true);
  return [...favorites, ...others];
}

/**
 * Format remaining sleep timer seconds as "mm:ss".
 */
export function formatSleepTimer(remainingSeconds) {
  const num = Number(remainingSeconds);
  if (!Number.isFinite(num) || num <= 0) return "00:00";
  const total = Math.floor(num);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

/**
 * Return the next recording in the queue after currentId, or null if at the end.
 */
export function getNextQueueItem(queue, currentId) {
  const safeQueue = toSafeArray(queue);
  if (safeQueue.length === 0) return null;
  if (!currentId) return safeQueue[0];

  const currentIndex = safeQueue.findIndex((item) => item.id === currentId);
  if (currentIndex === -1) return safeQueue[0];
  if (currentIndex + 1 >= safeQueue.length) return null;

  return safeQueue[currentIndex + 1];
}
