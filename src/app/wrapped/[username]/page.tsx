import { Suspense } from "react";
import Link from "next/link";
import WrappedStories from "@/app/wrapped/_components/WrappedStories";
import { fetchGitHubWrapped } from "@/lib/github";

async function WrappedContent({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ range?: string }>;
}) {
  const { username } = await params;
  const { range } = await searchParams;
  const selectedRange = range === "all" ? "all" : "2026";

  try {
    const data = await fetchGitHubWrapped(
      decodeURIComponent(username),
      selectedRange
    );
    return <WrappedStories data={data} />;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not load GitHub Wrapped.";

    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 p-6 text-center text-white">
        <div className="max-w-md space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8">
          <h1 className="text-2xl font-bold text-red-400">Oops!</h1>
          <p className="text-sm text-zinc-300">{message}</p>
          <Link
            href="/"
            className="inline-block rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
          >
            Back to Home
          </Link>
        </div>
      </main>
    );
  }
}

export default function WrappedPage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ range?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f6f8fa] text-[#656d76] dark:bg-[#010409] dark:text-[#8b949e]">
          Loading your GitHub Wrapped...
        </div>
      }
    >
      <WrappedContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
