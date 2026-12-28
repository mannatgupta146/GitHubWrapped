"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import WrappedStories from "@/app/wrapped/_components/WrappedStories";
import type { GitHubWrappedData } from "@/types/github";

export default function WrappedRoutePage() {
  const [data, setData] = useState<GitHubWrappedData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const username = sessionStorage.getItem("wrapped_username");
    const range = sessionStorage.getItem("wrapped_range") === "all" ? "all" : "2026";

    if (!username) {
      setError("No GitHub username selected.");
      return;
    }

    fetch(`/api/github/${encodeURIComponent(username)}?range=${range}`)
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
  }, []);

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
