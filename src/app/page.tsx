"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ThemeToggle from "@/components/ThemeToggle";
import UsernameForm from "@/components/UsernameForm";
import WrappedStories from "@/components/WrappedStories";
import type { GitHubWrappedData } from "@/types/github";

function HomeContent() {
  const searchParams = useSearchParams();
  const u = searchParams.get("u");
  const s = searchParams.get("s");
  const range = s === "all" ? "all" : "2026";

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
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#f6f8fa] text-sm text-[#656d76] dark:bg-[#010409] dark:text-[#8b949e]">
          Loading your GitHub Wrapped...
        </div>
      );
    }

    return <WrappedStories data={data} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#ffffff] text-[#1f2328] dark:bg-[#0d1117] dark:text-[#f0f6fc]">
      {/* GitHub-style minimal top bar */}
      <header className="border-b border-[#d0d7de] bg-[#f6f8fa] px-6 py-3.5 dark:border-[#30363d] dark:bg-[#010409]">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-2.5">
            <svg
              height="24"
              width="24"
              viewBox="0 0 16 16"
              fill="currentColor"
              className="text-[#1f2328] dark:text-[#f0f6fc]"
              aria-hidden="true"
            >
              <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
            </svg>
            <span className="text-sm font-semibold text-[#1f2328] dark:text-[#f0f6fc]">
              GitHub Wrapped
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
        <div className="flex w-full max-w-xl flex-col items-center space-y-8 text-center">
          <div className="space-y-3">
            <h1 className="text-5xl font-bold tracking-tight text-[#1f2328] dark:text-[#f0f6fc] sm:text-6xl">
              GitHub{" "}
              <span className="text-[#1a7f37] dark:text-[#39d353]">
                Wrapped
              </span>
            </h1>
            <p className="mx-auto max-w-md text-base text-[#656d76] dark:text-[#8b949e]">
              Turn your GitHub profile, top languages, and starred repositories
              into an interactive story.
            </p>
          </div>

          <UsernameForm />
        </div>
      </main>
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
