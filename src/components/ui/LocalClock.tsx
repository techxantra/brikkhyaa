"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/content/site";

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: site.timezone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

let current = "";
const subscribers = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function tick() {
  const next = formatter.format(new Date());
  if (next !== current) {
    current = next;
    subscribers.forEach((s) => s());
  }
}

function subscribe(cb: () => void) {
  subscribers.add(cb);
  if (!timer) {
    tick();
    timer = setInterval(tick, 1000);
  }
  return () => {
    subscribers.delete(cb);
    if (!subscribers.size && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

/** Live local time at the studio, e.g. "Guwahati 14:05:09 IST". */
export function LocalClock({ className, showCity = true }: { className?: string; showCity?: boolean }) {
  const time = useSyncExternalStore(
    subscribe,
    () => current || formatter.format(new Date()),
    () => "",
  );

  return (
    <span className={className}>
      {showCity && <span>{site.city} </span>}
      <time className="tabular-nums" suppressHydrationWarning>
        {time || "--:--:--"}
      </time>{" "}
      <span>{site.timezoneLabel}</span>
    </span>
  );
}
