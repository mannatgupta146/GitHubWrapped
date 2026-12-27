"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const EXAMPLE_USERS = ["torvalds", "gaearon", "sindresorhus"];

export default function UsernameForm() {
  const [username, setUsername] = useState("");
  const [range, setRange] = useState<"2026" | "all">("2026");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setLoading(false);
    const reset = () => setLoading(false);
    window.addEventListener("pageshow", reset);
    window.addEventListener("popstate", reset);
    return () => {
      window.removeEventListener("pageshow", reset);
      window.removeEventListener("popstate", reset);
    };
  }, [pathname]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) return;
    setLoading(true);
    const s = range === "all" ? "all" : "year";
    router.push(`/?u=${encodeURIComponent(trimmed)}&s=${s}`);
  };

  return (
    <div className="w-full max-w-md space-y-5 rounded-2xl border border-[#d0d7de] bg-[#f6f8fa] p-6 shadow-sm dark:border-[#30363d] dark:bg-[#161b22] dark:shadow-xl">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#656d76] dark:text-[#8b949e]">
            @
          </span>
          <input
            type="text"
            name="github-username"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter GitHub username..."
            className="w-full rounded-lg border border-[#d0d7de] bg-[#ffffff] py-3 pl-9 pr-4 text-[#1f2328] placeholder-[#656d76] outline-none transition focus:border-[#0969da] focus:ring-2 focus:ring-[#0969da]/20 dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#f0f6fc] dark:placeholder-[#8b949e] dark:focus:border-[#58a6ff] dark:focus:ring-[#58a6ff]/20"
            disabled={loading}
          />
        </div>
        <div className="grid grid-cols-2 gap-1 rounded-lg border border-[#d0d7de] bg-[#ffffff] p-1 dark:border-[#30363d] dark:bg-[#0d1117]">
          {(
            [
              { id: "2026", label: "2026" },
              { id: "all", label: "All Time" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRange(opt.id)}
              className={`cursor-pointer rounded-md py-1.5 text-xs font-medium transition ${
                range === opt.id
                  ? "bg-[#1f883d] text-white dark:bg-[#238636]"
                  : "text-[#656d76] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#f0f6fc]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <button
          type="submit"
          disabled={loading || !username.trim()}
          className="w-full cursor-pointer rounded-lg border border-[#1f2328]/15 bg-[#1f883d] py-3 font-semibold text-white transition hover:bg-[#1a7f37] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#f0f6fc]/10 dark:bg-[#238636] dark:hover:bg-[#2ea043]"
        >
          {loading ? "Generating Wrapped..." : "Unwrap My GitHub"}
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#656d76] dark:text-[#8b949e]">
        <span>Try:</span>
        {EXAMPLE_USERS.map((user) => (
          <button
            key={user}
            type="button"
            onClick={() => {
              setLoading(true);
              const s = range === "all" ? "all" : "year";
              router.push(`/?u=${encodeURIComponent(user)}&s=${s}`);
            }}
            className="cursor-pointer rounded-full border border-[#d0d7de] bg-[#ffffff] px-3 py-1 text-[#0969da] transition hover:border-[#0969da]/60 hover:bg-[#0969da]/5 dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#58a6ff] dark:hover:border-[#58a6ff]/60 dark:hover:bg-[#1f6feb]/10"
          >
            @{user}
          </button>
        ))}
      </div>
    </div>
  );
}
