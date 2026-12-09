import { useEffect, useState } from "react";

import { ANNOUNCE_AT_MS } from "@/lib/giveaway.functions";

export const ANNOUNCE_LABEL = "Itwar, 20 December — shaam 6 baje";

export function useTimeLeft(target: number) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  if (now === null) return null;
  const ms = Math.max(0, target - now);
  const sec = Math.floor(ms / 1000);
  return {
    ended: ms === 0,
    days: Math.floor(sec / 86400),
    hours: Math.floor((sec % 86400) / 3600),
    minutes: Math.floor((sec % 3600) / 60),
    seconds: sec % 60,
  };
}

export function GiveawayCountdown({ inverse = false }: { inverse?: boolean }) {
  const left = useTimeLeft(ANNOUNCE_AT_MS);
  if (left?.ended)
    return (
      <p className={"text-lg font-extrabold " + (inverse ? "text-white" : "text-navy")}>
        Winner ka elaan ho chuka hai 🎉
      </p>
    );
  const units = [
    ["Din", left?.days],
    ["Ghante", left?.hours],
    ["Minute", left?.minutes],
    ["Second", left?.seconds],
  ] as const;
  return (
    <div className="w-full max-w-md">
      <p
        className={
          "mb-2 text-xs font-bold uppercase tracking-[0.16em] " +
          (inverse ? "text-white/85" : "text-brand")
        }
      >
        Winner ka elaan: {ANNOUNCE_LABEL}
      </p>
      <div className="grid grid-cols-4 gap-2" role="timer" aria-live="off">
        {units.map(([label, value]) => (
          <div
            key={label}
            className={
              "rounded-2xl px-2 py-3 text-center " +
              (inverse ? "bg-white/15 ring-1 ring-white/25" : "bg-tint ring-1 ring-brand/15")
            }
          >
            <span
              className={
                "block text-2xl font-extrabold tabular-nums leading-none sm:text-3xl " +
                (inverse ? "text-white" : "text-navy")
              }
            >
              {value === undefined ? "--" : String(value).padStart(2, "0")}
            </span>
            <span
              className={
                "mt-1 block text-[0.65rem] font-bold uppercase tracking-wider " +
                (inverse ? "text-white/75" : "text-muted-foreground")
              }
            >
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
