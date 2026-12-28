"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function UsernameForm() {
  const [username, setUsername] = useState("");
  const [range, setRange] = useState<"2026" | "2025" | "all">("2026");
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
    try {
      const prev = JSON.parse(
        localStorage.getItem("recent_wrapped") ?? "[]"
      ) as string[];
      const next = Array.from(new Set([trimmed, ...prev])).slice(0, 20);
      localStorage.setItem("recent_wrapped", JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    const s = range === "all" ? "all" : range === "2025" ? "2025" : "year";
    router.push(`/?u=${encodeURIComponent(trimmed)}&s=${s}`);
  };

  return (
    <div className="w-full max-w-md space-y-3">
      <form
        onSubmit={handleSubmit}
        className="flex items-center rounded-full border-2 border-[#1f2328] bg-[#ffffff] p-1.5 shadow-sm transition focus-within:border-[#1f2328] dark:border-[#30363d] dark:bg-[#0d1117] dark:focus-within:border-[#f0f6fc]"
      >
        <span className="pl-3.5 text-sm font-medium text-[#656d76] dark:text-[#8b949e]">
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
          placeholder="github-username"
          className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-[#1f2328] placeholder-[#656d76] outline-none dark:text-[#f0f6fc] dark:placeholder-[#8b949e]"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !username.trim()}
          className="shrink-0 cursor-pointer rounded-full bg-[#1f883d] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1a7f37] disabled:cursor-not-allowed disabled:opacity-70 dark:bg-[#238636] dark:hover:bg-[#2ea043]"
        >
          {loading ? "Loading..." : `Unwrap ${range === "all" ? "All" : range}`}
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 pl-2 text-xs font-medium">
        <div className="flex items-center gap-4">
          {(
            [
              { id: "2026", label: "2026" },
              { id: "2025", label: "2025" },
              { id: "all", label: "All Time" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRange(opt.id)}
              className={`cursor-pointer border-b-2 pb-0.5 transition ${
                range === opt.id
                  ? "border-[#1f883d] font-semibold text-[#1f2328] dark:border-[#39d353] dark:text-[#f0f6fc]"
                  : "border-transparent text-[#656d76] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#f0f6fc]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <Link
          href="/demo"
          className="font-semibold text-[#1f2328] transition hover:underline dark:text-[#f0f6fc]"
        >
          Watch a demo →
        </Link>
      </div>
    </div>
  );
}
