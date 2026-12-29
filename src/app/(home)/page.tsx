"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import CompareShowcase from "@/app/(home)/_components/compare-showcase/CompareShowcase";
import HeroPreviewCard from "@/app/(home)/_components/HeroPreviewCard";
import RecapCard from "@/app/(home)/_components/RecapCard";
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

        {/* Community Collection */}
        <section className="space-y-6">
          <div className="space-y-1">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#9198a1]">
              THE COMMUNITY COLLECTION / 2026
            </p>
            <h2 className="text-2xl font-bold text-[#1f2328] dark:text-[#e6edf3]">
              Every developer has a story.
            </h2>
            <p className="max-w-2xl text-sm text-[#656d76] dark:text-[#9198a1]">
              Different languages. Different journeys. Explore a year of
              building through the eyes of the GitHub community.
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <RecapCard
              edition="contribution"
              indexLabel="01"
              name="Linus Torvalds"
              username="torvalds"
              avatarUrl="https://avatars.githubusercontent.com/u/1024025?v=4"
            />
            <RecapCard
              edition="editorial"
              indexLabel="02"
              name="Dan Abramov"
              username="gaearon"
              avatarUrl="https://avatars.githubusercontent.com/u/810438?v=4"
            />
            <RecapCard
              edition="language"
              indexLabel="03"
              name="Sindre Sorhus"
              username="sindresorhus"
              avatarUrl="https://avatars.githubusercontent.com/u/170270?v=4"
            />
          </div>
        </section>

        <CompareShowcase />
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
