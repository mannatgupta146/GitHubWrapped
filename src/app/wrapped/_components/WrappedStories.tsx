"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import LanguageBadge from "@/components/ui/LanguageBadge";
import type { GitHubWrappedData } from "@/types/github";

const SLIDE_DURATION_MS = 6500;
const MONTH_INITIALS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

const CHAPTERS = [
  { id: "01", title: "Initial commit", tag: "INITIALIZING" },
  { id: "02", title: "Footprint", tag: "THE FOOTPRINT" },
  { id: "03", title: "Streak", tag: "UNBROKEN" },
  { id: "04", title: "Repositories", tag: "THE BUILDER" },
  { id: "05", title: "Languages", tag: "YOUR STACK" },
  { id: "06", title: "After hours", tag: "AFTER HOURS" },
  { id: "07", title: "Peak month", tag: "PEAK PERFORMANCE" },
  { id: "08", title: "Final commit", tag: "SUMMARY" },
];

export default function WrappedStories({ data }: { data: GitHubWrappedData }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [copied, setCopied] = useState(false);

  const totalSlides = CHAPTERS.length;

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev < totalSlides - 1 ? prev + 1 : prev));
    setProgress(0);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev > 0 ? prev - 1 : 0));
    setProgress(0);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (currentSlide < totalSlides - 1) {
            setCurrentSlide((s) => s + 1);
            return 0;
          }
          return 100;
        }
        return prev + (100 / SLIDE_DURATION_MS) * 50;
      });
    }, 50);
    return () => clearInterval(interval);
  }, [currentSlide, isPaused, totalSlides]);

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
  const clockAngle = ((data.peakHour % 12) / 12) * 360;
  const chapter = CHAPTERS[currentSlide];

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f8fa] text-[#1f2328] dark:bg-[#0d1117] dark:text-[#e6edf3]">
      <Navbar />

      {/* Desktop 3-Column Documentary Layout / Mobile Fullscreen */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center gap-8 px-4 py-6 lg:px-8">
        {/* Left Chapter Navigation (Desktop) */}
        <aside className="hidden w-56 shrink-0 space-y-1 lg:block">
          <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#9198a1]">
            Your {data.rangeLabel}
          </p>
          {CHAPTERS.map((ch, idx) => {
            const active = idx === currentSlide;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setCurrentSlide(idx);
                  setProgress(0);
                }}
                className={`flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-left text-xs transition ${
                  active
                    ? "bg-[#ffffff] font-semibold text-[#1f2328] shadow-xs ring-1 ring-[#d0d7de] dark:bg-[#151b23] dark:text-[#e6edf3] dark:ring-[#30363d]"
                    : "text-[#656d76] hover:text-[#1f2328] dark:text-[#9198a1] dark:hover:text-[#e6edf3]"
                }`}
              >
                <span
                  className={`font-mono text-[10px] ${
                    active
                      ? "text-[#1a7f37] dark:text-[#3fb950]"
                      : "text-[#656d76] dark:text-[#9198a1]"
                  }`}
                >
                  {ch.id}
                </span>
                <span>{ch.title}</span>
              </button>
            );
          })}
        </aside>

        {/* Center Stage */}
        <section className="relative flex min-h-135 w-full flex-1 flex-col justify-between overflow-hidden rounded-xl border border-[#d0d7de] bg-[#ffffff] p-6 shadow-sm dark:border-[#30363d] dark:bg-[#151b23] sm:p-10">
          {/* Progress Bars */}
          <div className="relative z-20 space-y-3">
            <div className="flex gap-1">
              {CHAPTERS.map((ch, idx) => (
                <div
                  key={ch.id}
                  className="h-1 flex-1 overflow-hidden rounded-xs bg-[#eaeef2] dark:bg-[#30363d]"
                >
                  <div
                    className="h-full bg-[#1a7f37] transition-all duration-75 dark:bg-[#3fb950]"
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
            <div className="flex items-center justify-between font-mono text-xs text-[#656d76] dark:text-[#9198a1]">
              <span>
                {chapter.id} / {chapter.tag}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  className="cursor-pointer rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-2.5 py-0.5 font-sans text-xs font-medium text-[#1f2328] transition hover:bg-[#eaeef2] dark:border-[#30363d] dark:bg-[#1c2128] dark:text-[#e6edf3] dark:hover:bg-[#30363d]"
                >
                  {isPaused ? "Play" : "Pause"}
                </button>
                <span>
                  {currentSlide + 1} / {totalSlides}
                </span>
              </div>
            </div>
          </div>

          {/* Tap Zones */}
          <button
            type="button"
            aria-label="Previous chapter"
            onClick={prevSlide}
            className="absolute inset-y-16 left-0 z-10 w-1/4 cursor-pointer"
          />
          <button
            type="button"
            aria-label="Next chapter"
            onClick={nextSlide}
            className="absolute inset-y-16 right-0 z-10 w-1/4 cursor-pointer"
          />

          {/* Chapter Content */}
          <div className="relative z-0 my-auto py-6">
            {currentSlide === 0 && (
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.avatarUrl}
                    alt={data.name}
                    className="h-16 w-16 rounded-lg border border-[#d0d7de] dark:border-[#30363d]"
                  />
                  <div>
                    <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                      Your {data.rangeLabel === "All Time" ? "GitHub" : data.rangeLabel}.{" "}
                      <span className="text-[#1a7f37] dark:text-[#3fb950]">
                        Committed.
                      </span>
                    </h1>
                    <p className="font-mono text-xs text-[#656d76] dark:text-[#9198a1]">
                      git log --user={data.username} --range={data.rangeLabel}
                    </p>
                  </div>
                </div>
                {data.bio && (
                  <p className="max-w-lg text-sm text-[#656d76] dark:text-[#9198a1]">
                    &ldquo;{data.bio}&rdquo;
                  </p>
                )}
              </div>
            )}

            {currentSlide === 1 && (
              <div className="space-y-4">
                <p className="text-sm text-[#656d76] dark:text-[#9198a1]">
                  You showed up for
                </p>
                <p className="font-mono text-6xl font-black tabular-nums text-[#1a7f37] dark:text-[#3fb950]">
                  {data.activeDays} days
                </p>
                <p className="text-base text-[#1f2328] dark:text-[#e6edf3]">
                  Consistency is your superpower.
                </p>
                <div className="grid grid-cols-3 gap-3 pt-2 font-mono">
                  <div className="rounded-lg border border-[#d0d7de] bg-[#f6f8fa] p-3 dark:border-[#30363d] dark:bg-[#1c2128]">
                    <p className="text-lg font-bold">{data.commitsCount}</p>
                    <p className="text-[11px] text-[#656d76] dark:text-[#9198a1]">
                      Recent commits
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#d0d7de] bg-[#f6f8fa] p-3 dark:border-[#30363d] dark:bg-[#1c2128]">
                    <p className="text-lg font-bold text-[#8250df] dark:text-[#a371f7]">
                      {data.prsCount}
                    </p>
                    <p className="text-[11px] text-[#656d76] dark:text-[#9198a1]">
                      Pull requests
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#d0d7de] bg-[#f6f8fa] p-3 dark:border-[#30363d] dark:bg-[#1c2128]">
                    <p className="text-lg font-bold text-[#0969da] dark:text-[#58a6ff]">
                      {data.followers.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-[#656d76] dark:text-[#9198a1]">
                      Followers
                    </p>
                  </div>
                </div>
              </div>
            )}

            {currentSlide === 2 && (
              <div className="space-y-4">
                <p className="text-sm text-[#656d76] dark:text-[#9198a1]">
                  Longest unbroken chain
                </p>
                <p className="font-mono text-6xl font-black tabular-nums text-[#1a7f37] dark:text-[#3fb950]">
                  {data.bestStreak} days
                </p>
                <p className="text-sm text-[#656d76] dark:text-[#9198a1]">
                  Consecutive days with public contributions on GitHub.
                </p>
              </div>
            )}

            {currentSlide === 3 && (
              <div className="space-y-4">
                <p className="font-mono text-5xl font-black tabular-nums text-[#0969da] dark:text-[#58a6ff]">
                  {data.publicRepos}
                </p>
                <h2 className="text-2xl font-bold">Public repositories.</h2>
                <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                  <div className="rounded-lg border border-[#d0d7de] bg-[#f6f8fa] p-3 dark:border-[#30363d] dark:bg-[#1c2128]">
                    <p className="text-xl font-bold text-[#bf8700] dark:text-[#e3b341]">
                      {data.totalStars.toLocaleString()}
                    </p>
                    <p className="text-[#656d76] dark:text-[#9198a1]">
                      Lifetime stars
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#d0d7de] bg-[#f6f8fa] p-3 dark:border-[#30363d] dark:bg-[#1c2128]">
                    <p className="text-xl font-bold">
                      {data.totalForks.toLocaleString()}
                    </p>
                    <p className="text-[#656d76] dark:text-[#9198a1]">
                      Lifetime forks
                    </p>
                  </div>
                </div>
                {data.topRepo && (
                  <a
                    href={data.topRepo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="relative z-20 block rounded-lg border border-[#d0d7de] bg-[#f6f8fa] p-3 text-xs hover:border-[#0969da] dark:border-[#30363d] dark:bg-[#1c2128] dark:hover:border-[#58a6ff]"
                  >
                    <span className="text-[#656d76] dark:text-[#9198a1]">
                      Most starred:{" "}
                    </span>
                    <span className="font-semibold text-[#0969da] dark:text-[#58a6ff]">
                      {data.topRepo.name}
                    </span>
                  </a>
                )}
              </div>
            )}

            {currentSlide === 4 && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">
                  Top language:{" "}
                  <span className="text-[#0969da] dark:text-[#58a6ff]">
                    {data.topLanguages[0]?.name ?? "Mixed"}
                  </span>
                </h2>
                <div className="space-y-2.5">
                  {data.topLanguages.map((lang) => (
                    <div key={lang.name} className="space-y-1">
                      <div className="flex justify-between font-mono text-xs">
                        <span className="flex items-center gap-2">
                          <LanguageBadge name={lang.name} color={lang.color} />
                          {lang.name}
                        </span>
                        <span className="text-[#656d76] dark:text-[#9198a1]">
                          {lang.percentage}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-xs bg-[#eaeef2] dark:bg-[#1c2128]">
                        <div
                          className="h-full"
                          style={{
                            width: `${lang.percentage}%`,
                            backgroundColor: lang.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentSlide === 5 && (
              <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
                <div className="space-y-2">
                  <p className="text-sm text-[#656d76] dark:text-[#9198a1]">
                    Peak coding hour
                  </p>
                  <p className="font-mono text-5xl font-black text-[#bf8700] dark:text-[#e3b341]">
                    {data.peakHourLabel}
                  </p>
                  <p className="font-mono text-xs text-[#656d76] dark:text-[#9198a1]">
                    Busiest day: {data.busiestWeekday} · Late night:{" "}
                    {data.lateNightPct}%
                  </p>
                </div>
                <svg width="130" height="130" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    className="fill-[#f6f8fa] stroke-[#d0d7de] dark:fill-[#1c2128] dark:stroke-[#30363d]"
                    strokeWidth="2"
                  />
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
                    className="fill-[#1f2328] dark:fill-[#e6edf3]"
                  />
                </svg>
              </div>
            )}

            {currentSlide === 6 && (
              <div className="space-y-4">
                <h2 className="text-3xl font-extrabold">
                  {data.busiestMonth}{" "}
                  <span className="text-[#0969da] dark:text-[#58a6ff]">
                    led the year.
                  </span>
                </h2>
                <div className="flex h-28 items-end justify-between gap-1.5 rounded-lg border border-[#d0d7de] bg-[#f6f8fa] p-4 dark:border-[#30363d] dark:bg-[#1c2128]">
                  {data.monthlyActivity.map((val, idx) => {
                    const heightPct = Math.max(
                      8,
                      Math.round((val / maxMonthVal) * 100)
                    );
                    const isMax = val === maxMonthVal && val > 0;
                    return (
                      <div
                        key={idx}
                        className="flex flex-1 flex-col items-center gap-1"
                      >
                        <div className="flex h-20 w-full items-end">
                          <div
                            className={`w-full rounded-t-xs ${
                              isMax
                                ? "bg-[#1a7f37] dark:bg-[#3fb950]"
                                : "bg-[#d0d7de] dark:bg-[#30363d]"
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="font-mono text-[10px] text-[#656d76] dark:text-[#9198a1]">
                          {MONTH_INITIALS[idx]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {currentSlide === 7 && (
              <div className="mx-auto max-w-sm space-y-3">
                <div className="rounded-lg border border-[#d0d7de] bg-[#f6f8fa] p-5 text-[#1f2328] dark:border-[#30363d] dark:bg-[#1c2128] dark:text-[#e6edf3]">
                  <div className="flex items-center gap-3 border-b border-dashed border-[#d0d7de] pb-3 dark:border-[#30363d]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={data.avatarUrl}
                      alt={data.name}
                      className="h-10 w-10 rounded-md border border-[#d0d7de] dark:border-[#30363d]"
                    />
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold">
                        GitHub Wrapped · {data.rangeLabel}
                      </h3>
                      <p className="truncate font-mono text-xs text-[#656d76] dark:text-[#9198a1]">
                        @{data.username}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-1.5 py-3 font-mono text-xs">
                    {[
                      ["Active Days", `${data.activeDays}`],
                      ["Best Streak", `${data.bestStreak}d`],
                      ["Public Repos", `${data.publicRepos}`],
                      ["Lifetime Stars", data.totalStars.toLocaleString()],
                      ["Top Language", data.topLanguages[0]?.name ?? "N/A"],
                      ["Personality", data.codingVibe],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between">
                        <span className="text-[#656d76] dark:text-[#9198a1]">
                          {k}
                        </span>
                        <span className="font-semibold">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="relative z-20 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const text = `GitHub Wrapped (${data.rangeLabel}) @${data.username}\nActive Days: ${data.activeDays} | Streak: ${data.bestStreak}d | Repos: ${data.publicRepos} | Stars: ${data.totalStars}`;
                      navigator.clipboard?.writeText(text);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="cursor-pointer rounded-md border border-[#d0d7de] bg-[#ffffff] px-4 py-2 text-xs font-semibold transition hover:bg-[#eaeef2] dark:border-[#30363d] dark:bg-[#1c2128] dark:hover:bg-[#30363d]"
                  >
                    {copied ? "Copied!" : "Copy Summary"}
                  </button>
                  <Link
                    href="/"
                    className="rounded-md bg-[#1f883d] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1a7f37] dark:bg-[#238636] dark:hover:bg-[#2ea043]"
                  >
                    New Search
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Controls */}
          <div className="relative z-20 flex items-center justify-between text-xs text-[#656d76] dark:text-[#9198a1]">
            <button
              type="button"
              onClick={prevSlide}
              disabled={currentSlide === 0}
              className="cursor-pointer disabled:opacity-40"
            >
              ← Prev
            </button>
            <span className="font-mono text-[11px]">
              Use ← / → keys or Space
            </span>
            <button
              type="button"
              onClick={nextSlide}
              disabled={currentSlide === totalSlides - 1}
              className="cursor-pointer disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
