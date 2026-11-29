// Rest timer between sets. Only the start time is saved, so the timer keeps
// counting correctly after the page is closed and reopened.

export const restTimerKey = "workout-tracker-rest-timer";
export const REST_TARGET_MS = 5 * 60 * 1000; // count up to 5 minutes, then "Ready to go"
export const REST_STALE_MS = 60 * 60 * 1000; // after an hour it's no longer this workout's rest

/** Reps count as logged once they're a positive number ("0" and "" don't start the timer). */
export function isLoggedReps(value) {
    return Number(value) > 0;
}

/** A new timer starting now, labelled with what was just logged. */
export function startRestTimer(label, now = Date.now()) {
    return {startedAt: now, label};
}

/** {elapsedMs, ready} for display, or null when there's nothing to show. */
export function getRestStatus(timer, now) {
    if (!timer) return null;
    const elapsed = Math.max(0, now - timer.startedAt);
    if (elapsed >= REST_STALE_MS) return null;
    return {elapsedMs: Math.min(elapsed, REST_TARGET_MS), ready: elapsed >= REST_TARGET_MS};
}

export function formatElapsed(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
}

export function loadRestTimer(storage = globalThis.localStorage) {
    try {
        const timer = JSON.parse(storage.getItem(restTimerKey));
        return Number.isFinite(timer?.startedAt) ? timer : null;
    } catch {
        return null;
    }
}

export function saveRestTimer(timer, storage = globalThis.localStorage) {
    storage.setItem(restTimerKey, JSON.stringify(timer));
}

export function clearRestTimer(storage = globalThis.localStorage) {
    storage.removeItem(restTimerKey);
}
