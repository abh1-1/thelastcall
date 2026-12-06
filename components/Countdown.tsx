"use client";

import { useEffect, useState } from "react";

function diff(target: number) {
  const ms = Math.max(0, target - Date.now());
  return {
    days: Math.floor(ms / 86400000),
    hours: Math.floor((ms / 3600000) % 24),
    minutes: Math.floor((ms / 60000) % 60),
    seconds: Math.floor((ms / 1000) % 60),
    over: ms === 0,
  };
}

export default function Countdown({ startsAt }: { startsAt: string }) {
  const target = new Date(startsAt).getTime();
  const [left, setLeft] = useState<ReturnType<typeof diff> | null>(null);

  useEffect(() => {
    setLeft(diff(target));
    const id = setInterval(() => setLeft(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  const items = [
    { label: "Days", value: left?.days },
    { label: "Hours", value: left?.hours },
    { label: "Mins", value: left?.minutes },
    { label: "Secs", value: left?.seconds },
  ];

  return (
    <div className="flex items-stretch gap-1.5 sm:gap-2">
      {items.map((it, i) => (
        <div key={it.label} className="flex items-stretch gap-1.5 sm:gap-2">
          <div className="min-w-[58px] rounded-xl border border-acid/30 bg-black/50 px-2 py-2.5 text-center backdrop-blur-md sm:min-w-[74px]">
            <div className="display text-3xl tabular-nums text-acid sm:text-[2.6rem]">
              {it.value === undefined ? "--" : String(it.value).padStart(2, "0")}
            </div>
            <div className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.2em] text-ash sm:text-[9px]">
              {it.label}
            </div>
          </div>
          {i < items.length - 1 && (
            <span className="self-center text-lg text-acid/50">:</span>
          )}
        </div>
      ))}
    </div>
  );
}
