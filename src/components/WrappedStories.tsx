"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import type { GitHubWrappedData } from "@/types/github";

const SLIDE_DURATION_MS = 6500;
const TOTAL_SLIDES = 7;
const MONTH_INITIALS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

export default function WrappedStories({ data }: { data: GitHubWrappedData }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [copied, setCopied] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev < TOTAL_SLIDES - 1 ? prev + 1 : prev));
    setProgress(0);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev > 0 ? prev - 1 : 0));
    setProgress(0);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (currentSlide < TOTAL_SLIDES - 1) {
            setCurrentSlide((s) => s + 1);
            return 0;
          }
          return 100;
        }
        return prev + (100 / SLIDE_DURATION_MS) * 50;
      });
    }, 50);
    return () => clearInterval(interval);
  }, [currentSlide, isPaused]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") nextSlide();
      if (e.key === "ArrowLeft") prevSlide();
      if (e.key === " ") {
        e.preventDefault();
        setIsPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextSlide, prevSlide]);

  const maxMonthVal = Math.max(1, ...data.monthlyActivity);
  const bigNumber = data.totalStars + data.publicRepos + data.eventsCount;
  const maxStatVal = Math.max(
    1,
    data.publicRepos,
    data.commitsCount,
    data.prsCount,
    data.totalStars,
    data.totalForks
  );
  const clockAngle = ((data.peakHour % 12) / 12) * 360;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f6f8fa] p-4 dark:bg-[#010409]">
      <div className="relative flex h-170 w-full max-w-100 flex-col justify-between overflow-hidden rounded-3xl border border-[#d0d7de] bg-[#ffffff] p-6 text-[#1f2328] shadow-xl dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#f0f6fc] dark:shadow-2xl">
        {/* Top Progress Bars & Header */}
        <div className="relative z-20 space-y-3">
          <div className="flex gap-1">
            {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => (
              <div
                key={idx}
                className="h-1 flex-1 overflow-hidden rounded-full bg-[#30363d]"
              >
                <div
                  className="h-full bg-[#39d353] transition-all duration-75"
                  style={{
                    width:
                      idx < currentSlide
                        ? "100%"
                        : idx === currentSlide
                          ? `${progress}%`
                          : "0%",
                  }}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.avatarUrl}
                alt={data.username}
                className="h-8 w-8 rounded-full border border-[#d0d7de] dark:border-[#30363d]"
              />
              <div>
                <p className="text-sm font-semibold leading-none text-[#1f2328] dark:text-[#f0f6fc]">
                  {data.username}
                </p>
                <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                  {data.location ?? "GitHub Wrapped"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <ThemeToggle />
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                className="cursor-pointer rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-2.5 py-1 text-xs text-[#1f2328] transition hover:bg-[#eaeef2] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#c9d1d9] dark:hover:border-[#8b949e] dark:hover:bg-[#30363d]"
              >
                {isPaused ? "Play" : "Pause"}
              </button>
              <Link
                href="/"
                className="rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-2.5 py-1 text-xs text-[#1f2328] transition hover:bg-[#eaeef2] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#c9d1d9] dark:hover:border-[#8b949e] dark:hover:bg-[#30363d]"
              >
                ✕
              </Link>
            </div>
          </div>
        </div>

        {/* Left / Right Tap Navigation Zones */}
        <button
          type="button"
          aria-label="Previous slide"
          onClick={prevSlide}
          className="absolute inset-y-20 left-0 z-10 w-1/3 cursor-pointer"
        />
        <button
          type="button"
          aria-label="Next slide"
          onClick={nextSlide}
          className="absolute inset-y-20 right-0 z-10 w-1/3 cursor-pointer"
        />

        {/* Slide Content */}
        <div className="relative z-0 my-auto flex flex-col justify-center py-2">
          {/* Slide 0: Cover */}
          {currentSlide === 0 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-[#656d76] dark:text-[#8b949e]">
                <span>GitHub Wrapped</span>
                <span>{data.rangeLabel}</span>
              </div>
              <div className="space-y-1">
                <h1 className="text-5xl font-extrabold leading-none tracking-tight text-[#1f2328] dark:text-[#f0f6fc]">
                  Your
                  <br />
                  {data.rangeLabel === "All Time" ? "GitHub," : `${data.rangeLabel},`}
                  <br />
                  <span className="text-[#1a7f37] dark:text-[#39d353]">
                    committed.
                  </span>
                </h1>
              </div>
              <p className="text-sm leading-relaxed text-[#656d76] dark:text-[#8b949e]">
                Your repositories, languages, streaks, and late-night commits,
                all from your public GitHub profile.
              </p>
              <div className="flex items-center gap-3 rounded-xl border border-[#d0d7de] bg-[#f6f8fa] p-3 dark:border-[#30363d] dark:bg-[#161b22]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.avatarUrl}
                  alt={data.name}
                  className="h-12 w-12 rounded-full border border-[#d0d7de] dark:border-[#30363d]"
                />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#1f2328] dark:text-[#f0f6fc]">
                    {data.name}
                  </p>
                  <p className="truncate text-xs text-[#656d76] dark:text-[#8b949e]">
                    @{data.username}
                    {data.location ? ` · ${data.location}` : ""}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Slide 1: 01 · The big number */}
          {currentSlide === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#656d76] dark:text-[#8b949e]">
                <span>01 · The big number</span>
                <span>{new Date().getFullYear()}</span>
              </div>
              <div>
                <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                  Combined GitHub footprint
                </p>
                <p className="text-6xl font-black tabular-nums tracking-tight text-[#1a7f37] dark:text-[#39d353]">
                  {bigNumber.toLocaleString()}
                </p>
                <p className="text-lg font-medium text-[#1f2328] dark:text-[#f0f6fc]">
                  repos, stars &amp; recent actions.
                </p>
              </div>
              <div className="space-y-2.5 border-t border-[#d0d7de] pt-3 dark:border-[#30363d]">
                {[
                  { label: "Public Repos", val: data.publicRepos, color: "#0969da" },
                  { label: "Total Stars", val: data.totalStars, color: "#d29922" },
                  { label: "Recent Commits", val: data.commitsCount, color: "#1a7f37" },
                  { label: "Pull Requests", val: data.prsCount, color: "#8250df" },
                  { label: "Total Forks", val: data.totalForks, color: "#656d76" },
                ].map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#424a53] dark:text-[#c9d1d9]">
                        {item.label}
                      </span>
                      <span className="font-semibold tabular-nums text-[#1f2328] dark:text-[#f0f6fc]">
                        {item.val.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#eaeef2] dark:bg-[#161b22]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(4, Math.round((item.val / maxStatVal) * 100))}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Slide 2: 02 · Your year in activity */}
          {currentSlide === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#656d76] dark:text-[#8b949e]">
                <span>02 · Recent activity</span>
                <span>{new Date().getFullYear()}</span>
              </div>
              <div>
                <h2 className="text-4xl font-extrabold leading-tight text-[#1f2328] dark:text-[#f0f6fc]">
                  {data.busiestMonth}
                  <br />
                  <span className="text-[#0969da] dark:text-[#58a6ff]">
                    ran the show.
                  </span>
                </h2>
              </div>

              {/* 12-Month Bar Chart */}
              <div className="rounded-xl border border-[#d0d7de] bg-[#f6f8fa] p-4 dark:border-[#30363d] dark:bg-[#161b22]">
                <div className="flex h-24 items-end justify-between gap-1.5">
                  {data.monthlyActivity.map((val, idx) => {
                    const heightPct = Math.max(8, Math.round((val / maxMonthVal) * 100));
                    const isMax = val === maxMonthVal && val > 0;
                    return (
                      <div
                        key={idx}
                        className="flex flex-1 flex-col items-center gap-1"
                      >
                        <div className="flex h-20 w-full items-end">
                          <div
                            className={`w-full rounded-t ${
                              isMax
                                ? "bg-[#1a7f37] dark:bg-[#39d353]"
                                : "bg-[#d0d7de] dark:bg-[#30363d]"
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-[#656d76] dark:text-[#8b949e]">
                          {MONTH_INITIALS[idx]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-[#d0d7de] pt-3 dark:border-[#30363d]">
                <div>
                  <p className="text-2xl font-bold tabular-nums text-[#1f2328] dark:text-[#f0f6fc]">
                    {data.activeDays}
                  </p>
                  <p className="text-[11px] text-[#656d76] dark:text-[#8b949e]">
                    active days
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums text-[#1a7f37] dark:text-[#39d353]">
                    {data.bestStreak}
                  </p>
                  <p className="text-[11px] text-[#656d76] dark:text-[#8b949e]">
                    day streak
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums text-[#0969da] dark:text-[#58a6ff]">
                    {data.followers.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-[#656d76] dark:text-[#8b949e]">
                    followers
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Slide 3: 03 · Top languages */}
          {currentSlide === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#656d76] dark:text-[#8b949e]">
                <span>03 · Top languages</span>
                <span>{new Date().getFullYear()}</span>
              </div>
              <h2 className="text-3xl font-extrabold leading-tight text-[#1f2328] dark:text-[#f0f6fc]">
                Your favorite tools of the trade.
              </h2>
              {data.topLanguages.length > 0 ? (
                <div className="space-y-3 rounded-xl border border-[#d0d7de] bg-[#f6f8fa] p-4 dark:border-[#30363d] dark:bg-[#161b22]">
                  {data.topLanguages.map((lang) => (
                    <div key={lang.name} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-[#1f2328] dark:text-[#f0f6fc]">
                          {lang.name}
                        </span>
                        <span className="tabular-nums text-[#656d76] dark:text-[#8b949e]">
                          {lang.percentage}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#eaeef2] dark:bg-[#0d1117]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${lang.percentage}%`,
                            backgroundColor: lang.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#656d76] dark:text-[#8b949e]">
                  No language data found in public repositories.
                </p>
              )}
              {data.topRepo && (
                <div className="relative z-20 rounded-xl border border-[#d0d7de] bg-[#f6f8fa] p-3.5 dark:border-[#30363d] dark:bg-[#161b22]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#656d76] dark:text-[#8b949e]">
                      Top repo
                    </span>
                    <span className="text-xs font-semibold tabular-nums text-[#bf8700] dark:text-[#e3b341]">
                      ★ {data.topRepo.stars.toLocaleString()}
                    </span>
                  </div>
                  <a
                    href={data.topRepo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-0.5 block truncate font-semibold text-[#0969da] hover:underline dark:text-[#58a6ff]"
                  >
                    {data.topRepo.name}
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Slide 4: 04 · Peak coding hour */}
          {currentSlide === 4 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#656d76] dark:text-[#8b949e]">
                <span>04 · Your peak hour</span>
                <span>{new Date().getFullYear()}</span>
              </div>
              <div>
                <p className="text-sm text-[#424a53] dark:text-[#c9d1d9]">
                  You were most alive at
                </p>
                <p className="text-5xl font-black text-[#bf8700] dark:text-[#e3b341]">
                  {data.peakHourLabel}
                </p>
              </div>

              {/* Minimal Clock Dial */}
              <div className="flex justify-center py-2">
                <svg width="150" height="150" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    className="fill-[#f6f8fa] stroke-[#d0d7de] dark:fill-[#161b22] dark:stroke-[#30363d]"
                    strokeWidth="2"
                  />
                  <text
                    x="60"
                    y="16"
                    textAnchor="middle"
                    fill="#8b949e"
                    fontSize="8"
                  >
                    12
                  </text>
                  <text
                    x="106"
                    y="63"
                    textAnchor="middle"
                    fill="#8b949e"
                    fontSize="8"
                  >
                    3
                  </text>
                  <text
                    x="60"
                    y="110"
                    textAnchor="middle"
                    fill="#8b949e"
                    fontSize="8"
                  >
                    6
                  </text>
                  <text
                    x="14"
                    y="63"
                    textAnchor="middle"
                    fill="#8b949e"
                    fontSize="8"
                  >
                    9
                  </text>
                  <line
                    x1="60"
                    y1="60"
                    x2="60"
                    y2="24"
                    stroke="#e3b341"
                    strokeWidth="3"
                    strokeLinecap="round"
                    transform={`rotate(${clockAngle} 60 60)`}
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="4"
                    className="fill-[#1f2328] dark:fill-[#f0f6fc]"
                  />
                </svg>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-[#d0d7de] pt-3 dark:border-[#30363d]">
                <div>
                  <p className="text-2xl font-bold text-[#1f2328] dark:text-[#f0f6fc]">
                    {data.busiestWeekday}
                  </p>
                  <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                    busiest weekday
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums text-[#0969da] dark:text-[#58a6ff]">
                    {data.lateNightPct}%
                  </p>
                  <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                    late night (12 AM - 5 AM)
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Slide 5: 05 · Coding personality */}
          {currentSlide === 5 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-[#656d76] dark:text-[#8b949e]">
                <span>05 · Coding personality</span>
                <span>{new Date().getFullYear()}</span>
              </div>
              <div className="space-y-1">
                <p className="text-lg text-[#424a53] dark:text-[#c9d1d9]">
                  You&apos;re
                </p>
                <h2 className="text-4xl font-black leading-tight text-[#1a7f37] dark:text-[#39d353]">
                  {data.codingVibe}
                </h2>
              </div>
              <p className="text-base text-[#1f2328] dark:text-[#f0f6fc]">
                {data.vibeDescription}
              </p>
              <div className="rounded-xl border border-[#d0d7de] bg-[#f6f8fa] p-4 dark:border-[#30363d] dark:bg-[#161b22]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#8b949e]">
                  Why
                </p>
                <p className="mt-1 text-sm text-[#424a53] dark:text-[#c9d1d9]">
                  {data.vibeReason}
                </p>
              </div>
            </div>
          )}

          {/* Slide 6: 06 · Receipt Summary */}
          {currentSlide === 6 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[#656d76] dark:text-[#8b949e]">
                <span>06 · That&apos;s a wrap</span>
                <span>{data.rangeLabel}</span>
              </div>
              <div className="rounded-2xl border border-[#30363d] bg-[#f6f8fa] p-5 text-[#1f2328]">
                <div className="flex items-center gap-3 border-b border-dashed border-[#d0d7de] pb-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.avatarUrl}
                    alt={data.name}
                    className="h-11 w-11 rounded-full border border-[#d0d7de]"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-extrabold leading-tight">
                      GitHub Wrapped {data.rangeLabel}
                    </h3>
                    <p className="truncate text-xs text-[#656d76]">
                      @{data.username}
                      {data.location ? ` · ${data.location}` : ""}
                    </p>
                  </div>
                </div>
                <div className="space-y-1.5 py-3 text-xs">
                  {[
                    ["Public Repos", data.publicRepos.toString()],
                    ["Total Stars", data.totalStars.toLocaleString()],
                    ["Top Language", data.topLanguages[0]?.name ?? "N/A"],
                    ["Busiest Month", data.busiestMonth],
                    ["Peak Hour", data.peakHourLabel],
                    ["Best Streak", `${data.bestStreak} days`],
                    ["Personality", data.codingVibe],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-2">
                      <span className="text-[#656d76]">{k}</span>
                      <span className="font-semibold text-[#1f2328]">{v}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-dashed border-[#d0d7de] pt-2">
                  <span className="text-xs font-bold">TOTAL FOOTPRINT</span>
                  <span className="text-lg font-black tabular-nums text-[#1a7f37]">
                    {bigNumber.toLocaleString()}
                  </span>
                </div>
                <div className="mt-3 flex h-7 items-stretch justify-between gap-0.5 opacity-80">
                  {[2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1, 3, 2, 1, 2].map(
                    (w, i) => (
                      <div
                        key={i}
                        className="bg-[#1f2328]"
                        style={{ width: `${w * 2}px` }}
                      />
                    )
                  )}
                </div>
                <p className="mt-2 text-center text-[10px] tracking-widest text-[#656d76]">
                  KEEP THIS RECEIPT
                </p>
              </div>
              <div className="relative z-20 flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const text = `GitHub Wrapped ${new Date().getFullYear()} (@${data.username})\nRepos: ${data.publicRepos} | Stars: ${data.totalStars} | Top: ${data.topLanguages[0]?.name ?? "N/A"} | Vibe: ${data.codingVibe}`;
                    navigator.clipboard?.writeText(text);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="cursor-pointer rounded-lg border border-[#d0d7de] bg-[#f6f8fa] px-4 py-2 text-xs font-semibold text-[#1f2328] transition hover:bg-[#eaeef2] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#f0f6fc] dark:hover:border-[#8b949e] dark:hover:bg-[#30363d]"
                >
                  {copied ? "Copied!" : "Copy Summary"}
                </button>
                <Link
                  href="/"
                  className="inline-block rounded-lg bg-[#238636] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2ea043]"
                >
                  Try Another
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Hint */}
        <div className="relative z-20 flex items-center justify-between text-xs text-[#8b949e]">
          <span>Tap left/right or use arrows</span>
          <span>
            {currentSlide + 1} / {TOTAL_SLIDES}
          </span>
        </div>
      </div>
    </div>
  );
}
