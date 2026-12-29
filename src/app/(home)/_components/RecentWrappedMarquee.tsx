"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function RecentWrappedMarquee() {
  const [devs, setDevs] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/recent", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (Array.isArray(json.users)) {
          setDevs(json.users);
        }
      })
      .catch(() => {});
  }, []);

  if (devs.length === 0) return null;

  const shouldScroll = devs.length >= 6;
  const items = shouldScroll ? [...devs, ...devs] : devs;

  return (
    <section className="space-y-4 overflow-hidden">
      <div className="flex items-baseline justify-between">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#9198a1]">
            Recently Wrapped
          </p>
          <h2 className="text-xl font-bold text-[#1f2328] dark:text-[#e6edf3]">
            Developers who unwrapped their year
          </h2>
        </div>
        <span className="font-mono text-xs text-[#656d76] dark:text-[#9198a1]">
          {devs.length} {devs.length === 1 ? "developer" : "developers"}
        </span>
      </div>

      <div className="relative overflow-hidden py-2">
        <div
          className={`flex items-center gap-6 ${
            shouldScroll ? "animate-marquee w-max" : "flex-wrap"
          }`}
        >
          {items.map((user, idx) => (
            <Link
              key={`${user}-${idx}`}
              href={`/?u=${encodeURIComponent(user)}&s=year`}
              title={`@${user}`}
              className="group flex shrink-0 flex-col items-center gap-1.5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://github.com/${encodeURIComponent(user)}.png?size=80`}
                alt={user}
                className="h-12 w-12 rounded-full border border-[#d0d7de] bg-[#f6f8fa] object-cover transition group-hover:scale-110 group-hover:border-[#1a7f37] dark:border-[#30363d] dark:bg-[#151b23] dark:group-hover:border-[#3fb950]"
              />
              <span className="font-mono text-[10px] text-[#656d76] group-hover:text-[#1f2328] dark:text-[#9198a1] dark:group-hover:text-[#e6edf3]">
                @{user}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
