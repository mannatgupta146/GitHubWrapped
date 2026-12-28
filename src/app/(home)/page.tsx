"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import HeadToHead from "@/app/compare/_components/HeadToHead";
import HeroPreviewCard from "@/app/(home)/_components/HeroPreviewCard";
import RecentWrappedMarquee from "@/app/(home)/_components/RecentWrappedMarquee";
import UsernameForm from "@/app/(home)/_components/UsernameForm";
import ContributionCanvas3D from "@/app/wrapped/_components/ContributionCanvas3D";
import WrappedStories from "@/app/wrapped/_components/WrappedStories";
import type { GitHubWrappedData } from "@/types/github";
import Navbar from "@/components/layout/Navbar";
import TerminalLoader from "@/components/ui/TerminalLoader";

function HomeContent() {
  const searchParams = useSearchParams();
  const u = searchParams.get("u");
  const s = searchParams.get("s");
  const range = s === "all" ? "all" : s === "2025" ? "2025" : "2026";

  const [data, setData] = useState<GitHubWrappedData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!u) {
      setData(null);
      setError(null);
      return;
    }

    setData(null);
    setError(null);

    fetch(`/api/github/${encodeURIComponent(u)}?range=${range}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error ?? "Could not load GitHub Wrapped.");
        }
        setData(json);
      })
      .catch((err) => {
        setError(
          err instanceof Error ? err.message : "Could not load GitHub Wrapped."
        );
      });
  }, [u, range]);

  if (u) {
    if (error) {
      return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-[#f6f8fa] p-6 text-center text-[#1f2328] dark:bg-[#010409] dark:text-[#f0f6fc]">
          <div className="max-w-md space-y-4 rounded-2xl border border-[#d0d7de] bg-[#ffffff] p-8 dark:border-[#30363d] dark:bg-[#161b22]">
            <h1 className="text-2xl font-bold text-red-500">Oops!</h1>
            <p className="text-sm text-[#656d76] dark:text-[#8b949e]">{error}</p>
            <Link
              href="/"
              className="inline-block rounded-lg bg-[#238636] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2ea043]"
            >
              Back to Home
            </Link>
          </div>
        </main>
      );
    }

    if (!data) {
      return <TerminalLoader username={u} range={range} />;
    }

    return <WrappedStories data={data} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#ffffff] text-[#1f2328] dark:bg-[#0d1117] dark:text-[#f0f6fc]">
      <Navbar />

      {/* Hero with Full-Width Interactive WebGL Contribution Graph Background */}
      <section className="relative w-full overflow-hidden border-b border-[#d0d7de] bg-[#ffffff] dark:border-[#30363d] dark:bg-[#0d1117]">
        <div className="pointer-events-auto absolute inset-0 opacity-15 dark:opacity-20">
          <ContributionCanvas3D backgroundOnly />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#ffffff]/90 via-[#ffffff]/60 to-transparent dark:from-[#0d1117]/90 dark:via-[#0d1117]/60" />
        <div className="pointer-events-none relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-8 py-20 sm:px-12 lg:grid-cols-2">
          <div className="space-y-6 text-left">
            <h1 className="text-5xl font-extrabold leading-none tracking-tight text-[#1f2328] dark:text-[#f0f6fc] sm:text-6xl">
              Every commit
              <br />
              tells a <span className="text-[#1a7f37] dark:text-[#39d353]">story.</span>
            </h1>
            <p className="max-w-md text-base leading-relaxed text-[#656d76] dark:text-[#8b949e]">
              Enter any GitHub handle to generate an interactive recap of your
              repositories, streaks, peak coding hours, and top languages.
            </p>
            <div className="pointer-events-auto">
              <UsernameForm />
            </div>
          </div>

          {/* Interactive 3D Hero Preview Card */}
          <div className="hidden justify-center lg:flex">
            <HeroPreviewCard />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center space-y-16 px-8 py-14 sm:px-12">
        <RecentWrappedMarquee />

        {/* Featured Profiles */}
        <section className="space-y-6">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#8b949e]">
              Community
            </p>
            <h2 className="text-2xl font-bold text-[#1f2328] dark:text-[#f0f6fc]">
              Explore developer recaps
            </h2>
            <p className="text-sm text-[#656d76] dark:text-[#8b949e]">
              Click any profile below to preview their interactive story.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {/* Card 1: @torvalds (Bento Style) */}
            <Link
              href="/?u=torvalds&s=year"
              className="group flex flex-col justify-between rounded-3xl border border-[#d0d7de] bg-[#f6f8fa] p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-2 hover:border-[#0969da] hover:shadow-2xl dark:border-[#30363d] dark:bg-[#161b22] dark:hover:border-[#58a6ff]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="https://avatars.githubusercontent.com/u/1024025?v=4"
                      alt="torvalds"
                      className="h-10 w-10 rounded-xl border border-[#d0d7de] dark:border-[#30363d]"
                    />
                    <div>
                      <p className="text-sm font-extrabold text-[#1f2328] dark:text-[#f0f6fc]">
                        My 2026
                      </p>
                      <p className="text-xs text-[#0969da] dark:text-[#58a6ff]">
                        @torvalds
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#1f883d] px-2.5 py-0.5 text-[10px] font-bold text-white dark:bg-[#238636]">
                    Top 1%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl border border-[#d0d7de] bg-[#ffffff] p-3 dark:border-[#30363d] dark:bg-[#0d1117]">
                    <p className="text-[10px] uppercase text-[#656d76] dark:text-[#8b949e]">
                      Commits
                    </p>
                    <p className="mt-1 text-2xl font-black tabular-nums text-[#1a7f37] dark:text-[#39d353]">
                      3,717
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#d0d7de] bg-[#ffffff] p-3 dark:border-[#30363d] dark:bg-[#0d1117]">
                    <p className="text-[10px] uppercase text-[#656d76] dark:text-[#8b949e]">
                      Streak
                    </p>
                    <p className="mt-1 text-2xl font-black tabular-nums text-[#1f2328] dark:text-[#f0f6fc]">
                      104d
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border border-[#d0d7de] bg-[#ffffff] p-2 dark:border-[#30363d] dark:bg-[#0d1117]">
                    <p className="text-[9px] text-[#656d76] dark:text-[#8b949e]">
                      Month
                    </p>
                    <p className="text-xs font-bold text-[#1f2328] dark:text-[#f0f6fc]">
                      Aug
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#d0d7de] bg-[#ffffff] p-2 dark:border-[#30363d] dark:bg-[#0d1117]">
                    <p className="text-[9px] text-[#656d76] dark:text-[#8b949e]">
                      Day
                    </p>
                    <p className="text-xs font-bold text-[#1f2328] dark:text-[#f0f6fc]">
                      Fri
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#d0d7de] bg-[#ffffff] p-2 dark:border-[#30363d] dark:bg-[#0d1117]">
                    <p className="text-[9px] text-[#656d76] dark:text-[#8b949e]">
                      Stars
                    </p>
                    <p className="text-xs font-bold text-[#bf8700] dark:text-[#e3b341]">
                      278K
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#d0d7de] pt-3 text-xs dark:border-[#30363d]">
                <span className="font-semibold text-[#656d76] dark:text-[#8b949e]">
                  Bento Style · C
                </span>
                <span className="font-semibold text-[#0969da] group-hover:underline dark:text-[#58a6ff]">
                  Watch →
                </span>
              </div>
            </Link>

            {/* Card 2: @gaearon (Headline Style) */}
            <Link
              href="/?u=gaearon&s=year"
              className="group flex flex-col justify-between rounded-3xl border border-[#d0d7de] bg-[#f6f8fa] p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-2 hover:border-[#0969da] hover:shadow-2xl dark:border-[#30363d] dark:bg-[#161b22] dark:hover:border-[#58a6ff]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="https://avatars.githubusercontent.com/u/810438?v=4"
                      alt="gaearon"
                      className="h-7 w-7 rounded-full border border-[#d0d7de] dark:border-[#30363d]"
                    />
                    <span className="text-xs font-semibold text-[#0969da] dark:text-[#58a6ff]">
                      @gaearon
                    </span>
                  </div>
                  <span className="text-xs text-[#656d76] dark:text-[#8b949e]">
                    2026
                  </span>
                </div>

                <div>
                  <p className="text-xs text-[#656d76] dark:text-[#8b949e]">
                    This year I shipped
                  </p>
                  <p className="text-5xl font-black tabular-nums tracking-tight text-[#1a7f37] dark:text-[#39d353]">
                    836
                  </p>
                  <p className="text-sm font-bold text-[#1f2328] dark:text-[#f0f6fc]">
                    commits. Top 5% of devs.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-[#d0d7de] bg-[#ffffff] p-2.5 dark:border-[#30363d] dark:bg-[#0d1117]">
                    <p className="text-[10px] text-[#656d76] dark:text-[#8b949e]">
                      Streak
                    </p>
                    <p className="text-sm font-bold text-[#1f2328] dark:text-[#f0f6fc]">
                      17 days
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#d0d7de] bg-[#ffffff] p-2.5 dark:border-[#30363d] dark:bg-[#0d1117]">
                    <p className="text-[10px] text-[#656d76] dark:text-[#8b949e]">
                      Stars
                    </p>
                    <p className="text-sm font-bold text-[#bf8700] dark:text-[#e3b341]">
                      517K
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#d0d7de] pt-3 text-xs dark:border-[#30363d]">
                <span className="font-semibold text-[#656d76] dark:text-[#8b949e]">
                  Headline · JavaScript
                </span>
                <span className="font-semibold text-[#0969da] group-hover:underline dark:text-[#58a6ff]">
                  Watch →
                </span>
              </div>
            </Link>

            {/* Card 3: @sindresorhus (Poster Style) */}
            <Link
              href="/?u=sindresorhus&s=year"
              className="group flex flex-col justify-between rounded-3xl border border-[#d0d7de] bg-[#f6f8fa] p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-2 hover:border-[#0969da] hover:shadow-2xl dark:border-[#30363d] dark:bg-[#161b22] dark:hover:border-[#58a6ff]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="https://avatars.githubusercontent.com/u/170270?v=4"
                      alt="sindresorhus"
                      className="h-10 w-10 rounded-xl border border-[#d0d7de] dark:border-[#30363d]"
                    />
                    <div>
                      <p className="text-sm font-extrabold text-[#1f2328] dark:text-[#f0f6fc]">
                        My 2026
                      </p>
                      <p className="text-xs text-[#0969da] dark:text-[#58a6ff]">
                        @sindresorhus
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#1f2328] px-2.5 py-0.5 text-[10px] font-bold text-white dark:bg-[#f0f6fc] dark:text-[#0d1117]">
                    Top 0.5%
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <p className="text-[10px] font-semibold uppercase text-[#656d76] dark:text-[#8b949e]">
                    Top Languages
                  </p>
                  <p className="font-semibold text-[#1f2328] dark:text-[#f0f6fc]">
                    1. JavaScript
                  </p>
                  <p className="font-semibold text-[#1f2328] dark:text-[#f0f6fc]">
                    2. TypeScript
                  </p>
                  <p className="font-semibold text-[#1f2328] dark:text-[#f0f6fc]">
                    3. Swift
                  </p>
                </div>

                <div className="flex items-baseline justify-between border-t border-[#d0d7de] pt-3 dark:border-[#30363d]">
                  <span className="text-[10px] uppercase text-[#656d76] dark:text-[#8b949e]">
                    Stars Earned
                  </span>
                  <span className="text-2xl font-black text-[#1f2328] dark:text-[#f0f6fc]">
                    1M+
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#d0d7de] pt-3 text-xs dark:border-[#30363d]">
                <span className="font-semibold text-[#656d76] dark:text-[#8b949e]">
                  Poster Style · TypeScript
                </span>
                <span className="font-semibold text-[#0969da] group-hover:underline dark:text-[#58a6ff]">
                  Watch →
                </span>
              </div>
            </Link>
          </div>
        </section>

        <HeadToHead />
      </main>

      <footer className="border-t border-[#d0d7de] bg-[#f6f8fa] px-6 py-4 text-center text-xs text-[#656d76] dark:border-[#30363d] dark:bg-[#010409] dark:text-[#8b949e]">
        Public GitHub profile data only · No login required
      </footer>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f6f8fa] text-sm text-[#656d76] dark:bg-[#010409] dark:text-[#8b949e]">
          Loading...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
