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

const SLIDE_BG = [
  "bg-[#0d1117] text-[#f0f6fc]",
  "bg-[#f3d2b3] text-[#1f2328]",
  "bg-[#f5f2eb] text-[#1f2328]",
  "bg-[#ff1e6e] text-white",
  "bg-[#bbf7d0] text-[#1f2328]",
  "bg-[#090d1f] text-white",
  "bg-[#f5f2eb] text-[#1f2328]",
  "bg-[#f5f2eb] text-[#1f2328]",
];

function createZipBlob(files: { name: string; data: Uint8Array }[]): Blob {
  const crcTable = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crcTable[i] = c;
  }
  const crc32 = (buf: Uint8Array) => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };

  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const enc = new TextEncoder();

  for (const file of files) {
    const nameBytes = enc.encode(file.name);
    const crc = crc32(file.data);
    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(8, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, file.data.length, true);
    lv.setUint32(22, file.data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);
    parts.push(local, file.data);

    const cd = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, file.data.length, true);
    cv.setUint32(24, file.data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    cd.set(nameBytes, 46);
    central.push(cd);

    offset += local.length + file.data.length;
  }

  const cdSize = central.reduce((s, c) => s + c.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);

  return new Blob(
    [...parts, ...central, eocd].map((u) => new Uint8Array(u)),
    { type: "application/zip" }
  );
}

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

  const renderSlideCanvas = useCallback(
    (slideIdx: number): HTMLCanvasElement | null => {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      const bgColors = [
        "#0d1117",
        "#f3d2b3",
        "#f5f2eb",
        "#ff1e6e",
        "#bbf7d0",
        "#090d1f",
        "#f5f2eb",
        "#0d1117",
      ];
      const isLight = [false, true, true, false, true, false, true, false][slideIdx] ?? false;
      ctx.fillStyle = bgColors[slideIdx] ?? "#0d1117";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (slideIdx !== 7) {
        const ch = CHAPTERS[slideIdx];
        ctx.fillStyle = isLight ? "#656d76" : "#8b949e";
        ctx.font = "600 28px monospace";
        ctx.fillText(`${ch.id} / ${ch.tag}`, 80, 108);
        ctx.textAlign = "right";
        ctx.fillText(`@${data.username}`, canvas.width - 80, 108);
        ctx.textAlign = "left";

        ctx.fillStyle = isLight ? "#1f2328" : "#ffffff";
        ctx.font = "900 84px sans-serif";
        const headlines = [
          `Your ${data.rangeLabel},`,
          "The bits in between.",
          `${data.bestStreak} days`,
          `${data.publicRepos.toLocaleString()} repos`,
          data.topLanguages[0]?.name ?? "Mixed",
          data.peakHourLabel,
          data.busiestMonth,
        ];
        ctx.fillText(headlines[slideIdx] ?? ch.title, 80, 320);

        ctx.fillStyle = isLight ? "#4b5563" : "#c9d1d9";
        ctx.font = "500 34px sans-serif";
        const subs = [
          `${data.totalContributions.toLocaleString()} contributions`,
          `${data.activeDays} active days · ${data.commitsCount} commits`,
          "Longest unbroken contribution streak",
          `${data.totalStars.toLocaleString()} lifetime stars · ${data.totalForks.toLocaleString()} forks`,
          `${data.topLanguages[0]?.percentage ?? 0}% primary language`,
          `Busiest weekday: ${data.busiestWeekday} · ${data.lateNightPct}% late-night`,
          `Ran the show · ${data.activeDays} active days`,
        ];
        ctx.fillText(subs[slideIdx] ?? "", 80, 410);

        ctx.fillStyle = isLight ? "#656d76" : "#8b949e";
        ctx.font = "500 24px monospace";
        ctx.fillText(`github-wrapped · ${data.rangeLabel}`, 80, 1840);
        return canvas;
      }

      // Slide 7: Receipt Poster
      ctx.fillStyle = "#c9d1d9";
      ctx.font = "500 28px sans-serif";
      ctx.fillText("That's a wrap", 80, 96);
      ctx.textAlign = "right";
      ctx.fillText(data.rangeLabel, canvas.width - 80, 96);
      ctx.textAlign = "left";

      const rx = 80;
      const ry = 140;
      const rw = canvas.width - 160;
      const rh = 1620;
      ctx.fillStyle = "#f5f2eb";
      ctx.beginPath();
      ctx.roundRect(rx, ry, rw, rh, 28);
      ctx.fill();

      ctx.fillStyle = "#1f2328";
      ctx.font = "900 72px sans-serif";
      ctx.fillText("GitHub wrapped", rx + 56, ry + 112);
      ctx.fillText(data.rangeLabel, rx + 56, ry + 190);
      ctx.fillStyle = "#1a7f37";
      ctx.font = "600 30px monospace";
      ctx.fillText(`@${data.username}`, rx + 56, ry + 244);

      const rows = [
        ["Active Days", `${data.activeDays}d`],
        ["Best Streak", `${data.bestStreak}d`],
        ["Public Repos", data.publicRepos.toLocaleString()],
        ["Lifetime Stars", data.totalStars.toLocaleString()],
        ["Top Language", data.topLanguages[0]?.name ?? "N/A"],
        ["Peak Hour", data.peakHourLabel],
        ["Busiest Month", data.busiestMonth],
        ["Personality", data.codingVibe],
      ];
      rows.forEach(([label, val], idx) => {
        const y = ry + 360 + idx * 96;
        ctx.fillStyle = "#656d76";
        ctx.font = "500 30px monospace";
        ctx.fillText(label, rx + 56, y);
        ctx.fillStyle = "#1f2328";
        ctx.font = "700 32px monospace";
        ctx.textAlign = "right";
        ctx.fillText(val, rx + rw - 56, y);
        ctx.textAlign = "left";
      });

      ctx.fillStyle = "#656d76";
      ctx.font = "700 28px monospace";
      ctx.fillText("TOTAL CONTRIBUTIONS", rx + 56, ry + 1225);
      ctx.fillStyle = "#1f2328";
      ctx.font = "900 76px monospace";
      ctx.textAlign = "right";
      ctx.fillText(data.totalContributions.toLocaleString(), rx + rw - 56, ry + 1235);
      ctx.textAlign = "left";

      const bars = [4, 2, 3, 2, 6, 2, 3, 4, 2, 3, 2, 2, 4, 3, 2, 6, 3, 2, 3, 4, 2, 3, 2, 4, 2, 3, 3, 2, 4, 2];
      let bx = rx + 56;
      const by = ry + 1310;
      ctx.fillStyle = "#1f2328";
      bars.forEach((w) => {
        ctx.fillRect(bx, by, w * 4, 130);
        bx += w * 4 + 8;
      });
      return canvas;
    },
    [data]
  );

  const downloadWrappedCard = useCallback(() => {
    const canvas = renderSlideCanvas(currentSlide);
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `github-wrapped-${data.username}-0${currentSlide + 1}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }, [currentSlide, data.username, renderSlideCanvas]);

  const downloadAllZip = useCallback(async () => {
    const files: { name: string; data: Uint8Array }[] = [];
    for (let i = 0; i < CHAPTERS.length; i++) {
      const canvas = renderSlideCanvas(i);
      if (!canvas) continue;
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
      if (!blob) continue;
      const buf = new Uint8Array(await blob.arrayBuffer());
      files.push({
        name: `github-wrapped-${data.username}-0${i + 1}.png`,
        data: buf,
      });
    }
    const zipBlob = createZipBlob(files);
    const url = URL.createObjectURL(zipBlob);
    const link = document.createElement("a");
    link.download = `github-wrapped-${data.username}-posters.zip`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  }, [data.username, renderSlideCanvas]);

  const shareReceiptPoster = useCallback(
    async (platform: "instagram" | "x" | "linkedin") => {
      const canvas = renderSlideCanvas(7);
      if (!canvas) return;
      const blob = await new Promise<Blob | null>((res) =>
        canvas.toBlob(res, "image/png")
      );
      if (!blob) return;

      const file = new File([blob], `github-wrapped-${data.username}.png`, {
        type: "image/png",
      });

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: `GitHub Wrapped (${data.rangeLabel})`,
          });
          return;
        } catch {
          // User cancelled or share sheet unavailable; fall through
        }
      }

      // Desktop fallback: copy PNG to clipboard so user can paste (Cmd+V / Ctrl+V)
      if (navigator.clipboard && typeof ClipboardItem !== "undefined") {
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ "image/png": blob }),
          ]);
        } catch {
          // Clipboard write blocked; fall back to download
        }
      }

      if (platform === "instagram") {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.download = `github-wrapped-${data.username}.png`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
        return;
      }

      const shareText = `GitHub Wrapped (${data.rangeLabel}): ${data.totalContributions.toLocaleString()} contributions and a ${data.bestStreak}-day streak. https://github.com/${data.username}`;
      const targetUrl =
        platform === "x"
          ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`
          : `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(shareText)}`;
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    },
    [data.bestStreak, data.rangeLabel, data.totalContributions, data.username, renderSlideCanvas]
  );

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

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-6 lg:px-8">

        {/* Unified Poster + Action Panel Frame */}
        <div className="mx-auto flex flex-col items-center gap-6 rounded-2xl border border-[#d0d7de] bg-[#ffffff] p-4 shadow-sm lg:flex-row lg:items-stretch dark:border-[#30363d] dark:bg-[#161b22] sm:p-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous chapter"
              onClick={prevSlide}
              disabled={currentSlide === 0}
              className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#d0d7de] bg-[#f6f8fa] text-[#1f2328] transition hover:bg-[#eaeef2] disabled:opacity-35 sm:inline-flex dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3] dark:hover:bg-[#1c2128]"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
          <section
            className={`relative flex aspect-9/16 h-[calc(100vh-10rem)] max-h-172 w-auto max-w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#d0d7de] p-5 shadow-lg dark:border-[#30363d] sm:p-6 ${SLIDE_BG[currentSlide] ?? SLIDE_BG[0]
              }`}
          >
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
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  className="cursor-pointer rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-2.5 py-0.5 font-sans text-xs font-medium text-[#1f2328] transition hover:bg-[#eaeef2] dark:border-[#30363d] dark:bg-[#1c2128] dark:text-[#e6edf3] dark:hover:bg-[#30363d]"
                >
                  {isPaused ? "Play" : "Pause"}
                </button>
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
                <div className="relative space-y-5 text-center">
                  <div className="pointer-events-none absolute -top-12 left-1/2 h-44 w-44 -translate-x-1/2 rounded-full border border-white/10" />
                  <div className="pointer-events-none absolute -top-20 left-1/2 h-60 w-60 -translate-x-1/2 rounded-full border border-dashed border-white/10" />

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.avatarUrl}
                    alt={data.name}
                    className="relative mx-auto h-20 w-20 rounded-2xl border-2 border-[#3fb950]/60 object-cover shadow-lg"
                  />
                  <div className="relative space-y-1">
                    <p className="font-mono text-xs font-semibold text-[#3fb950]">
                      @{data.username}
                    </p>
                    <h1 className="text-5xl font-black leading-none tracking-tight text-white">
                      Your {data.rangeLabel === "All Time" ? "GitHub" : data.rangeLabel},
                    </h1>
                    <p className="text-4xl font-light leading-none text-[#fbbf24]">
                      developed.
                    </p>
                  </div>
                  {data.bio && (
                    <p className="relative mx-auto max-w-xs text-xs leading-relaxed text-[#9198a1]">
                      &ldquo;{data.bio}&rdquo;
                    </p>
                  )}
                  <div className="relative pt-1">
                    <span className="inline-block rounded-full border border-[#30363d] bg-[#161b22] px-3.5 py-1 font-mono text-xs text-[#e6edf3]">
                      {data.totalContributions.toLocaleString()} contributions
                    </span>
                  </div>
                </div>
              )}

              {currentSlide === 1 && (
                <div className="space-y-4 text-[#1f2328]">
                  <div>
                    <h2 className="text-3xl font-black leading-none tracking-tight">
                      The bits
                    </h2>
                    <p className="text-3xl font-light leading-tight text-[#c84b18]">
                      in between.
                    </p>
                  </div>

                  <div className="relative space-y-3.5 border-l-2 border-[#c84b18]/35 pl-4">
                    {[
                      {
                        meta: `Active footprint · ${data.rangeLabel}`,
                        title: `${data.activeDays} days of building`,
                      },
                      {
                        meta: "Code shipped",
                        title: `${data.commitsCount.toLocaleString()} recent commits`,
                      },
                      {
                        meta: "Collaboration",
                        title: `${data.prsCount} pull requests opened`,
                      },
                      {
                        meta: "Community",
                        title: `${data.followers.toLocaleString()} followers`,
                      },
                    ].map((item) => (
                      <div key={item.meta} className="relative">
                        <span className="absolute -left-5.5 top-1 h-2.5 w-2.5 rounded-full border-2 border-[#c84b18] bg-[#f3d2b3]" />
                        <p className="font-mono text-xs text-[#656d76]">{item.meta}</p>
                        <p className="text-sm font-bold text-[#1f2328]">{item.title}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentSlide === 2 && (
                <div className="space-y-5">
                  <p className="text-sm text-[#656d76] dark:text-[#9198a1]">
                    Longest unbroken chain
                  </p>
                  <p className="font-mono text-6xl font-black tabular-nums text-[#1a7f37] dark:text-[#3fb950]">
                    {data.bestStreak} days
                  </p>
                  <div className="flex items-center gap-1.5 py-1">
                    {Array.from({ length: 12 }, (_, i) => (
                      <span
                        key={i}
                        className="h-7 flex-1 rounded-xs bg-[#1a7f37] dark:bg-[#3fb950]"
                        style={{ opacity: 0.35 + (i / 11) * 0.65 }}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[#656d76] dark:text-[#9198a1]">
                    Consecutive days with public contributions on GitHub.
                  </p>
                </div>
              )}

              {currentSlide === 3 && (
                <div className="space-y-4 text-white">
                  <div>
                    <h2 className="text-3xl font-black leading-tight tracking-tight">
                      Repositories
                    </h2>
                    <p className="text-2xl font-light leading-tight text-white/90">
                      &amp; open-source impact.
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                    <span className="h-2 w-2 rounded-full bg-white" />
                    <span>{data.rangeLabel} · Public GitHub</span>
                  </div>

                  <div>
                    <p className="font-mono text-6xl font-black tabular-nums leading-none">
                      {data.publicRepos.toLocaleString()}
                    </p>
                    <p className="mt-1 text-sm text-white/90">
                      Public repositories maintained
                    </p>
                  </div>

                  <div className="space-y-2 border-t border-white/25 pt-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Lifetime stars</span>
                      <span className="font-mono font-bold">
                        {data.totalStars.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-white/20 pt-2">
                      <span className="font-semibold">Lifetime forks</span>
                      <span className="font-mono font-bold">
                        {data.totalForks.toLocaleString()}
                      </span>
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
                <div className="space-y-4 text-white">
                  <div>
                    <p className="text-sm text-white/75">You were most alive at</p>
                    <p className="font-mono text-5xl font-black leading-none text-[#fbbf24]">
                      {data.peakHourLabel}
                    </p>
                  </div>

                  <div className="flex justify-center py-1">
                    <svg viewBox="0 0 180 180" className="h-44 w-44">
                      <circle
                        cx="90"
                        cy="90"
                        r="80"
                        fill="none"
                        stroke="rgba(255,255,255,0.14)"
                        strokeWidth="1"
                      />
                      {Array.from({ length: 12 }, (_, i) => {
                        const angle = i * 30;
                        return (
                          <g key={i} transform={`rotate(${angle} 90 90)`}>
                            <line
                              x1="90"
                              y1="22"
                              x2="90"
                              y2="30"
                              stroke="#fbbf24"
                              strokeOpacity="0.45"
                              strokeWidth="3.5"
                              strokeLinecap="round"
                            />
                            <line
                              x1="90"
                              y1="56"
                              x2="90"
                              y2="64"
                              stroke="#fbbf24"
                              strokeOpacity="0.3"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                            />
                          </g>
                        );
                      })}
                      <line
                        x1="90"
                        y1="90"
                        x2="90"
                        y2="32"
                        stroke="#fbbf24"
                        strokeWidth="4"
                        strokeLinecap="round"
                        transform={`rotate(${clockAngle} 90 90)`}
                      />
                      <circle cx="90" cy="90" r="5" fill="#fbbf24" />
                    </svg>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-white/15 pt-3 font-mono">
                    <div>
                      <p className="text-xl font-black text-white">
                        {data.busiestWeekday}
                      </p>
                      <p className="text-xs text-white/65">Busiest weekday</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-black text-[#fbbf24]">
                        {data.lateNightPct}%
                      </p>
                      <p className="whitespace-nowrap text-xs text-white/65">Late-night</p>
                    </div>
                  </div>
                </div>
              )}

              {currentSlide === 6 && (
                <div className="space-y-4 text-[#1f2328]">
                  <div>
                    <h2 className="text-4xl font-black leading-none tracking-tight">
                      {data.busiestMonth}
                    </h2>
                    <p className="text-3xl font-extrabold leading-tight text-[#2538ff]">
                      ran the show.
                    </p>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-[#e9e4d9] px-4 py-3 text-xs">
                    <span className="font-bold text-[#1f2328]">{data.busiestMonth}</span>
                    <span className="font-mono font-bold text-[#2538ff]">
                      {data.totalContributions.toLocaleString()} contributions
                    </span>
                  </div>

                  <div className="flex h-32 items-end justify-between gap-1.5 pt-2">
                    {data.monthlyActivity.map((val, idx) => {
                      const heightPct = Math.max(
                        10,
                        Math.round((val / maxMonthVal) * 100)
                      );
                      const isMax = val === maxMonthVal && val > 0;
                      return (
                        <div
                          key={idx}
                          className="flex flex-1 flex-col items-center gap-1"
                        >
                          <div className="flex h-24 w-full items-end">
                            <div
                              className={`w-full rounded-t-md ${isMax ? "bg-[#2538ff]" : "bg-[#d6d0c4]"
                                }`}
                              style={{ height: `${heightPct}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs font-semibold text-[#656d76]">
                            {MONTH_INITIALS[idx]}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-3 gap-2 border-t border-[#d6d0c4] pt-3 font-mono">
                    <div>
                      <p className="text-xl font-black text-[#1f2328]">{data.activeDays}</p>
                      <p className="text-xs text-[#656d76]">Active days</p>
                    </div>
                    <div>
                      <p className="text-xl font-black text-[#1f2328]">{data.bestStreak}d</p>
                      <p className="text-xs text-[#656d76]">Best streak</p>
                    </div>
                    <div>
                      <p className="text-xl font-black text-[#1f2328]">{data.publicRepos}</p>
                      <p className="whitespace-nowrap text-xs text-[#656d76]">Repos</p>
                    </div>
                  </div>
                </div>
              )}

              {currentSlide === 7 && (
                <div className="space-y-4 text-[#1f2328]">
                  <div className="flex items-start justify-between border-b border-dashed border-[#c7c2b8] pb-3">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#656d76]">
                        That&apos;s a wrap · {data.rangeLabel}
                      </p>
                      <h3 className="text-2xl font-black tracking-tight text-[#1f2328]">
                        GitHub wrapped
                      </h3>
                      <p className="truncate font-mono text-xs font-semibold text-[#1a7f37]">
                        @{data.username}
                      </p>
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={data.avatarUrl}
                      alt={data.name}
                      className="h-11 w-11 shrink-0 rounded-lg border border-[#d0d7de] object-cover"
                    />
                  </div>
                  <div className="space-y-1.5 py-2 font-mono text-xs">
                    {[
                      ["Active Days", `${data.activeDays}d`],
                      ["Best Streak", `${data.bestStreak}d`],
                      ["Public Repos", data.publicRepos.toLocaleString()],
                      ["Lifetime Stars", data.totalStars.toLocaleString()],
                      ["Top Language", data.topLanguages[0]?.name ?? "N/A"],
                      ["Peak Hour", data.peakHourLabel],
                      ["Busiest Month", data.busiestMonth],
                      ["Personality", data.codingVibe],
                    ].map(([k, v]) => (
                      <div key={k} className="flex items-center gap-2">
                        <span className="text-[#656d76]">{k}</span>
                        <span className="flex-1 border-b border-dotted border-[#c7c2b8]" />
                        <span className="font-bold text-[#1f2328]">{v}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-baseline justify-between border-t border-dashed border-[#c7c2b8] pt-3">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#656d76]">
                      Total
                    </span>
                    <span className="font-mono text-3xl font-black tabular-nums text-[#1f2328]">
                      {data.totalContributions.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex h-7 items-stretch justify-between gap-0.5 pt-1 opacity-85">
                    {[3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 4, 2, 1, 2, 3, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1].map(
                      (w, idx) => (
                        <span
                          key={idx}
                          className="bg-[#1f2328]"
                          style={{ width: `${w * 2}px` }}
                        />
                      )
                    )}
                  </div>
                </div>
              )}
            </div>

          </section>

            <button
              type="button"
              aria-label="Next chapter"
              onClick={nextSlide}
              disabled={currentSlide === totalSlides - 1}
              className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#d0d7de] bg-[#f6f8fa] text-[#1f2328] transition hover:bg-[#eaeef2] disabled:opacity-35 sm:inline-flex dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3] dark:hover:bg-[#1c2128]"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          {/* Right Action Sidebar */}
          <div className="flex w-full flex-col justify-between gap-6 border-t border-[#d0d7de] pt-5 lg:w-64 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0 dark:border-[#30363d]">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.avatarUrl}
                  alt={data.name}
                  className="h-8 w-8 rounded-full border border-[#d0d7de] object-cover dark:border-[#30363d]"
                />
                <span className="truncate font-mono text-sm font-bold text-[#1f2328] dark:text-[#e6edf3]">
                  @{data.username}
                </span>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={downloadWrappedCard}
                  className="w-full cursor-pointer rounded-lg bg-[#1f883d] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1a7f37] dark:bg-[#238636] dark:hover:bg-[#2ea043]"
                >
                  Download current poster
                </button>
                <button
                  type="button"
                  onClick={downloadAllZip}
                  className="w-full cursor-pointer rounded-lg border border-[#d0d7de] bg-[#f6f8fa] px-4 py-2.5 text-xs font-semibold text-[#1f2328] transition hover:bg-[#eaeef2] dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3] dark:hover:bg-[#1c2128]"
                >
                  Download all posters (.zip)
                </button>
                <div className="space-y-2 pt-2">
                  <p className="font-mono text-xs text-[#656d76] dark:text-[#8b949e]">
                    Share this poster
                  </p>
                  <div className="flex items-center gap-2">
                    {/* Instagram */}
                    <button
                      type="button"
                      aria-label="Share on Instagram"
                      onClick={() => void shareReceiptPoster("instagram")}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#d0d7de] bg-[#ffffff] text-[#656d76] transition hover:border-[#e1306c]/50 hover:text-[#e1306c] dark:border-[#30363d] dark:bg-[#1c2128] dark:text-[#8b949e] dark:hover:border-[#f472b6]/50 dark:hover:text-[#f472b6]"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                      </svg>
                    </button>

                    {/* X */}
                    <button
                      type="button"
                      aria-label="Share on X"
                      onClick={() => void shareReceiptPoster("x")}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#d0d7de] bg-[#ffffff] text-[#656d76] transition hover:border-[#1f2328]/50 hover:text-[#1f2328] dark:border-[#30363d] dark:bg-[#1c2128] dark:text-[#8b949e] dark:hover:border-[#e6edf3]/50 dark:hover:text-[#e6edf3]"
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </button>

                    {/* LinkedIn */}
                    <button
                      type="button"
                      aria-label="Share on LinkedIn"
                      onClick={() => void shareReceiptPoster("linkedin")}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#d0d7de] bg-[#ffffff] text-[#656d76] transition hover:border-[#0a66c2]/50 hover:text-[#0a66c2] dark:border-[#30363d] dark:bg-[#1c2128] dark:text-[#8b949e] dark:hover:border-[#38bdf8]/50 dark:hover:text-[#38bdf8]"
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" />
                        <circle cx="4" cy="4" r="2" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-[#d0d7de] pt-4 dark:border-[#30363d]">
              <Link
                href="/wrapped"
                className="group flex items-center justify-between rounded-lg border border-[#d0d7de] bg-[#ffffff] px-3.5 py-2.5 text-xs font-semibold text-[#1f2328] shadow-xs transition hover:border-[#1f883d]/50 hover:bg-[#f6f8fa] dark:border-[#30363d] dark:bg-[#1c2128] dark:text-[#e6edf3] dark:hover:border-[#3fb950]/50 dark:hover:bg-[#21262d]"
              >
                <span className="flex items-center gap-2">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5 text-[#656d76] dark:text-[#8b949e]">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 11h-6" />
                    <path d="m19 8-3 3 3 3" />
                  </svg>
                  <span>Unwrap another user</span>
                </span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5 text-[#656d76] transition-transform group-hover:translate-x-0.5 dark:text-[#8b949e]">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
