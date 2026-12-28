"use client";

import { useEffect, useState } from "react";

export default function TerminalLoader({
  username,
  range = "2026",
}: {
  username?: string;
  range?: string;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const tag = range === "all" ? "all-time" : range;
  const steps = [
    `git checkout -b wrapped-${tag}`,
    `git fetch origin --range=${tag}`,
    "git add .",
    `git commit -m "build: compile ${tag} stats"`,
    `git push origin wrapped-${tag}`,
  ];

  useEffect(() => {
    const id = setInterval(() => {
      setStepIdx((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 350);
    return () => clearInterval(id);
  }, [steps.length]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f8fa] p-6 dark:bg-[#0d1117]">
      <div className="w-full max-w-md overflow-hidden rounded-lg border border-[#d0d7de] bg-[#ffffff] font-mono text-xs shadow-lg dark:border-[#30363d] dark:bg-[#151b23]">
        <div className="flex items-center justify-between border-b border-[#d0d7de] bg-[#f6f8fa] px-4 py-2.5 text-[#656d76] dark:border-[#30363d] dark:bg-[#1c2128] dark:text-[#9198a1]">
          <span>github-wrapped - terminal</span>
          <span>{range}</span>
        </div>
        <div className="space-y-2 p-5 text-[#1f2328] dark:text-[#e6edf3]">
          <p className="text-[#1a7f37] dark:text-[#3fb950]">
            $ git wrapped {username ? `--user ${username} ` : ""}--year {range}
          </p>
          {steps.slice(0, stepIdx + 1).map((line, i) => (
            <p
              key={line}
              className={
                i === stepIdx
                  ? "text-[#1f2328] dark:text-[#e6edf3]"
                  : "text-[#656d76] dark:text-[#9198a1]"
              }
            >
              {i < stepIdx ? "[ok] " : "[..] "}
              {line}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
