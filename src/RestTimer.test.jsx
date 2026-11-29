import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {act, render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App.jsx";
import {restTimerKey} from "./lib/restTimer.js";

const START = new Date("2026-11-29T12:00:00Z").getTime();

beforeEach(() => {
    vi.useFakeTimers({shouldAdvanceTime: true});
    vi.setSystemTime(START);
});

afterEach(() => {
    vi.useRealTimers();
});

async function openBench() {
    const user = userEvent.setup({advanceTimers: vi.advanceTimersByTime});
    render(<App/>);
    await user.click(screen.getByRole("button", {name: /^Chest/}));
    await user.type(screen.getByPlaceholderText(/add chest exercise/i), "bench press{Enter}");
    await user.click(screen.getByRole("button", {name: "+ Add set"}));
    return user;
}

function advance(ms) {
    act(() => {
        vi.advanceTimersByTime(ms);
    });
}

describe("rest timer", () => {
    it("is hidden until reps are logged", async () => {
        const user = await openBench();
        await user.type(screen.getByLabelText("Set 1 weight"), "135");
        expect(screen.queryByRole("timer")).not.toBeInTheDocument();
    });

    it("does not start for 0 reps", async () => {
        const user = await openBench();
        await user.type(screen.getByLabelText("Set 1 reps"), "0");
        expect(screen.queryByRole("timer")).not.toBeInTheDocument();
    });

    it("starts when reps are entered, saves the time, and counts up", async () => {
        const user = await openBench();
        await user.type(screen.getByLabelText("Set 1 reps"), "8");

        const timer = screen.getByRole("timer");
        expect(timer).toHaveTextContent("Rest 0:00");
        expect(timer).toHaveTextContent("Bench Press · set 1");
        expect(JSON.parse(localStorage.getItem(restTimerKey)).startedAt).toBeGreaterThanOrEqual(START);

        advance(83_000);
        expect(screen.getByRole("timer")).toHaveTextContent("Rest 1:23");
    });

    it("says Ready to go after 5 minutes", async () => {
        const user = await openBench();
        await user.type(screen.getByLabelText("Set 1 reps"), "8");
        advance(5 * 60_000);
        expect(screen.getByRole("timer")).toHaveTextContent("Ready to go");
    });

    it("restarts when reps change again", async () => {
        const user = await openBench();
        await user.type(screen.getByLabelText("Set 1 reps"), "8");
        advance(120_000);
        await user.clear(screen.getByLabelText("Set 1 reps"));
        expect(screen.getByRole("timer")).toHaveTextContent("Rest 2:00"); // clearing doesn't restart
        await user.type(screen.getByLabelText("Set 1 reps"), "9");
        expect(screen.getByRole("timer")).toHaveTextContent("Rest 0:00");
    });

    it("survives closing and reopening the page", async () => {
        localStorage.setItem(restTimerKey, JSON.stringify({startedAt: START - 150_000, label: "Squat · set 3"}));
        render(<App/>);
        expect(screen.getByRole("timer")).toHaveTextContent("Rest 2:30");
        expect(screen.getByRole("timer")).toHaveTextContent("Squat · set 3");
    });

    it("can be dismissed", async () => {
        const user = await openBench();
        await user.type(screen.getByLabelText("Set 1 reps"), "8");
        await user.click(screen.getByRole("button", {name: "Dismiss rest timer"}));
        expect(screen.queryByRole("timer")).not.toBeInTheDocument();
        expect(localStorage.getItem(restTimerKey)).toBeNull();
    });
});
