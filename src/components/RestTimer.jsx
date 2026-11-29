import {useEffect, useState} from "react";
import {CheckCircle2, Timer, X} from "lucide-react";
import {formatElapsed, getRestStatus} from "../lib/restTimer.js";
import {iconButtonClass} from "./fields.js";

const TICK_MS = 1000;

/** The current time, refreshed every second while `ticking`. */
function useNow(ticking) {
    const [now, setNow] = useState(Date.now);
    useEffect(() => {
        if (!ticking) return undefined;
        const id = setInterval(() => setNow(Date.now()), TICK_MS);
        return () => clearInterval(id);
    }, [ticking]);
    return now;
}

/**
 * Counts up from the last logged reps and says "Ready to go" after 5 minutes.
 * Give it `key={timer.startedAt}` so a restart begins from a fresh clock.
 */
export default function RestTimer({timer, onDismiss}) {
    const [ready, setReady] = useState(false);
    const now = useNow(!ready);
    const status = getRestStatus(timer, now);
    if (status && status.ready !== ready) setReady(status.ready); // stop ticking once ready
    if (!status) return null;

    const {elapsedMs} = status;
    return (
        <div
            role="timer"
            aria-live="off"
            className={`sticky top-0 z-30 mb-4 flex items-center gap-3 rounded-lg border px-3 py-2 text-sm shadow-lg backdrop-blur ${ready
                ? "border-emerald-500/50 bg-emerald-950/80 text-emerald-200"
                : "border-amber-500/40 bg-stone-900/90 text-stone-100"}`}
        >
            {ready
                ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400"/>
                : <Timer className="h-4 w-4 shrink-0 text-amber-400"/>}
            <span className="font-medium">
                {ready ? "Ready to go" : <>Rest <span className="font-mono tabular-nums">{formatElapsed(elapsedMs)}</span></>}
            </span>
            {timer.label && <span className="min-w-0 truncate text-xs text-stone-400">{timer.label}</span>}
            <button type="button" aria-label="Dismiss rest timer" onClick={onDismiss} className={`ml-auto ${iconButtonClass}`}>
                <X className="h-3.5 w-3.5"/>
            </button>
        </div>
    );
}
