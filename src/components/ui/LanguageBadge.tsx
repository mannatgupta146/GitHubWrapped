const LANG_META: Record<string, { abbr: string; color: string }> = {
  TypeScript: { abbr: "TS", color: "#3178c6" },
  JavaScript: { abbr: "JS", color: "#f1e05a" },
  Python: { abbr: "PY", color: "#3572A5" },
  Rust: { abbr: "RS", color: "#dea584" },
  Go: { abbr: "GO", color: "#00ADD8" },
  Java: { abbr: "JV", color: "#b07219" },
  "C++": { abbr: "C+", color: "#f34b7d" },
  C: { abbr: "C", color: "#555555" },
  "C#": { abbr: "C#", color: "#178600" },
  Ruby: { abbr: "RB", color: "#701516" },
  Swift: { abbr: "SW", color: "#F05138" },
  Kotlin: { abbr: "KT", color: "#A97BFF" },
  HTML: { abbr: "H5", color: "#e34c26" },
  CSS: { abbr: "C3", color: "#563d7c" },
  Shell: { abbr: "SH", color: "#89e051" },
  PHP: { abbr: "PH", color: "#4F5D95" },
  Dart: { abbr: "DT", color: "#00B4AB" },
  Vue: { abbr: "VU", color: "#41b883" },
  Svelte: { abbr: "SV", color: "#ff3e00" },
  Scala: { abbr: "SC", color: "#c22d40" },
  Elixir: { abbr: "EX", color: "#6e4a7e" },
  Haskell: { abbr: "HS", color: "#5e5086" },
  Lua: { abbr: "LU", color: "#000080" },
  R: { abbr: "R", color: "#198CE7" },
  SQL: { abbr: "SQ", color: "#e38c00" },
};

export default function LanguageBadge({
  name,
  color,
}: {
  name: string;
  color?: string;
}) {
  const meta = LANG_META[name];
  const abbr = meta?.abbr ?? name.slice(0, 2).toUpperCase();
  const bg = meta?.color ?? color ?? "#8b949e";

  return (
    <span
      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] font-mono text-[9px] font-bold text-white shadow-xs"
      style={{ backgroundColor: bg }}
      title={name}
    >
      {abbr}
    </span>
  );
}
