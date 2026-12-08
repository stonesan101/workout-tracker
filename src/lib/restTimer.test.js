import {describe, expect, it} from "vitest";
import {
    REST_STALE_MS,
    REST_TARGET_MS,
    clearRestTimer,
    formatElapsed,
    getRestStatus,
    isLoggedReps,
    loadRestTimer,
    restTimerKey,
    saveRestTimer,
    startRestTimer,
} from "./restTimer.js";

describe("isLoggedReps", () => {
    it("is true only for a positive number of reps", () => {
        expect(isLoggedReps("8")).toBe(true);
        expect(isLoggedReps("12")).toBe(true);
        expect(isLoggedReps("")).toBe(false);
        expect(isLoggedReps("0")).toBe(false);
        expect(isLoggedReps(undefined)).toBe(false);
    });
});

describe("startRestTimer", () => {
    it("records the start time and label", () => {
        expect(startRestTimer("Bench Press · set 1", 42)).toEqual({startedAt: 42, label: "Bench Press · set 1"});
    });
});

describe("getRestStatus", () => {
    const startedAt = 1_000_000;

    it("is null without a timer", () => {
        expect(getRestStatus(null, startedAt)).toBeNull();
    });

    it("counts up from the last reps update", () => {
        expect(getRestStatus({startedAt}, startedAt + 83_000)).toEqual({elapsedMs: 83_000, ready: false});
    });

    it("is ready at 5 minutes and stops counting there", () => {
        expect(getRestStatus({startedAt}, startedAt + REST_TARGET_MS)).toEqual({elapsedMs: REST_TARGET_MS, ready: true});
        expect(getRestStatus({startedAt}, startedAt + REST_TARGET_MS + 60_000).elapsedMs).toBe(REST_TARGET_MS);
    });

    it("hides once the timer is stale (e.g. reopened the next day)", () => {
        expect(getRestStatus({startedAt}, startedAt + REST_STALE_MS)).toBeNull();
    });

    it("treats a start time in the future (clock change) as just started", () => {
        expect(getRestStatus({startedAt}, startedAt - 5_000)).toEqual({elapsedMs: 0, ready: false});
    });
});

describe("formatElapsed", () => {
    it("shows minutes and zero-padded seconds", () => {
        expect(formatElapsed(0)).toBe("0:00");
        expect(formatElapsed(9_999)).toBe("0:09");
        expect(formatElapsed(83_000)).toBe("1:23");
        expect(formatElapsed(REST_TARGET_MS)).toBe("5:00");
    });
});

describe("saving the timer", () => {
    it("round-trips through storage", () => {
        const timer = {startedAt: 123, label: "Bench Press · set 2"};
        saveRestTimer(timer, localStorage);
        expect(loadRestTimer(localStorage)).toEqual(timer);
    });

    it("loads null when nothing or junk is saved", () => {
        expect(loadRestTimer(localStorage)).toBeNull();
        localStorage.setItem(restTimerKey, "not json");
        expect(loadRestTimer(localStorage)).toBeNull();
        localStorage.setItem(restTimerKey, JSON.stringify({label: "no time"}));
        expect(loadRestTimer(localStorage)).toBeNull();
    });

    it("clears", () => {
        saveRestTimer({startedAt: 1, label: ""}, localStorage);
        clearRestTimer(localStorage);
        expect(localStorage.getItem(restTimerKey)).toBeNull();
    });
});
