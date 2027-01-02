"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import type { GitHubWrappedData } from "@/types/github";
import { toYearbookData, type YearbookAspectRatio } from "@/types/yearbook";
import {
  ASPECT_DIMENSIONS,
  YEARBOOK_CHAPTERS,
  YEARBOOK_DURATION,
} from "@/lib/video/yearbook/config";
import { YearbookEngine } from "@/lib/video/yearbook/book/yearbookScene";
import { exportYearbookVideo } from "@/lib/video/export/videoExporter";
import {
  createZipBlob,
  renderPosterCanvas,
  STUDIO_CHAPTERS,
} from "./studioUtils";

type StudioMode = "slideshow" | "video";

const ASPECT_CLASS: Record<YearbookAspectRatio, string> = {
  "9:16": "aspect-9/16",
  "16:9": "aspect-16/9",
  "4:5": "aspect-4/5",
  "1:1": "aspect-square",
};

export default function UnwrapStudio({ data }: { data: GitHubWrappedData }) {
  const [mode, setMode] = useState<StudioMode>("slideshow");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem("unwrap-studio-mode");
    if (saved === "video" || saved === "slideshow") {
      setMode(saved);
    }
    const savedAspect = sessionStorage.getItem("unwrap-studio-aspect");
    if (
      savedAspect === "9:16" ||
      savedAspect === "16:9" ||
      savedAspect === "4:5" ||
      savedAspect === "1:1"
    ) {
      setAspect(savedAspect);
    }
    setMounted(true);
  }, []);

  const changeMode = (next: StudioMode) => {
    setMode(next);
    sessionStorage.setItem("unwrap-studio-mode", next);
  };

  const changeAspect = (next: YearbookAspectRatio) => {
    setAspect(next);
    sessionStorage.setItem("unwrap-studio-aspect", next);
  };
  const [aspect, setAspect] = useState<YearbookAspectRatio>("9:16");
  const [slide, setSlide] = useState(0);

  // Video state
  const videoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<YearbookEngine | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [videoTime, setVideoTime] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportPct, setExportPct] = useState(0);

  // Slideshow preview data URL & preloaded avatar
  const [slidePreviewUrl, setSlidePreviewUrl] = useState<string>("");
  const [shareModal, setShareModal] = useState<"instagram" | "x" | "linkedin" | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [avatarImg, setAvatarImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => setAvatarImg(img);
    img.src = data.avatarUrl;
  }, [data.avatarUrl]);

  useEffect(() => {
    const canvas = renderPosterCanvas(data, slide, aspect, 0.5, avatarImg);
    setSlidePreviewUrl(canvas.toDataURL("image/png"));
  }, [data, slide, aspect, avatarImg]);

  // Mount/unmount YearbookEngine when in video mode
  useEffect(() => {
    if (mode !== "video") {
      setPlaying(false);
      return;
    }
    const canvas = videoCanvasRef.current;
    if (!canvas) return;
    const engine = new YearbookEngine(canvas, toYearbookData(data));
    engineRef.current = engine;
    engine.renderFrame(videoTime, aspect);
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, data]);

  useEffect(() => {
    if (mode === "video") {
      engineRef.current?.renderFrame(videoTime, aspect);
    }
  }, [mode, videoTime, aspect]);

  useEffect(() => {
    if (mode !== "video" || !playing || exporting) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setVideoTime((prev) => {
        const next = prev + dt;
        return next >= YEARBOOK_DURATION ? 0 : next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode, playing, exporting]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (mode === "slideshow") {
        if (e.key === "ArrowRight") setSlide((s) => Math.min(STUDIO_CHAPTERS.length - 1, s + 1));
        if (e.key === "ArrowLeft") setSlide((s) => Math.max(0, s - 1));
      } else if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);

  const downloadCurrentSlide = useCallback(() => {
    const canvas = renderPosterCanvas(data, slide, aspect, 1, avatarImg);
    const link = document.createElement("a");
    link.download = `github-wrapped-${data.username}-${data.rangeLabel}-0${slide + 1}-${aspect.replace(":", "x")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }, [aspect, avatarImg, data, slide]);

  const downloadAllZip = useCallback(async () => {
    const files: { name: string; data: Uint8Array }[] = [];
    for (let i = 0; i < STUDIO_CHAPTERS.length; i++) {
      const canvas = renderPosterCanvas(data, i, aspect, 1, avatarImg);
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
      if (!blob) continue;
      files.push({
        name: `github-wrapped-${data.username}-0${i + 1}.png`,
        data: new Uint8Array(await blob.arrayBuffer()),
      });
    }
    const zip = createZipBlob(files);
    const url = URL.createObjectURL(zip);
    const link = document.createElement("a");
    link.download = `github-wrapped-${data.username}-posters.zip`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  }, [aspect, avatarImg, data]);

  const handleExportVideo = async () => {
    const canvas = videoCanvasRef.current;
    const engine = engineRef.current;
    if (!canvas || !engine || exporting) return;
    setPlaying(false);
    setExporting(true);
    setExportPct(0);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const blob = await exportYearbookVideo(
        canvas,
        engine,
        aspect,
        setExportPct,
        controller.signal
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = `github-wrapped-${data.username}-yearbook.webm`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      // Cancelled
    } finally {
      setExporting(false);
      abortRef.current = null;
    }
  };

  const sharePoster = (platform: "instagram" | "x" | "linkedin") => {
    setCopiedShare(false);
    setShareModal(platform);
  };

  if (!mounted) {
    return (
      <div className="flex min-h-screen flex-col bg-[#f6f8fa] text-[#1f2328] dark:bg-[#0d1117] dark:text-[#e6edf3]">
        <Navbar />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f8fa] text-[#1f2328] dark:bg-[#0d1117] dark:text-[#e6edf3]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        {/* Studio Header & Mode Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#656d76] dark:text-[#8b949e]">
              Wrapped Studio · @{data.username}
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Your year, unwrapped.
            </h1>
          </div>

          <div className="inline-flex rounded-lg border border-[#d0d7de] bg-[#ffffff] p-1 dark:border-[#30363d] dark:bg-[#161b22]">
            <button
              type="button"
              onClick={() => changeMode("slideshow")}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                mode === "slideshow"
                  ? "bg-[#1f2328] text-white dark:bg-[#e6edf3] dark:text-[#0d1117]"
                  : "text-[#656d76] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#e6edf3]"
              }`}
            >
              Slideshow
            </button>
            <button
              type="button"
              onClick={() => changeMode("video")}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                mode === "video"
                  ? "bg-[#1f2328] text-white dark:bg-[#e6edf3] dark:text-[#0d1117]"
                  : "text-[#656d76] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:text-[#e6edf3]"
              }`}
            >
              Yearbook Film
            </button>
          </div>
        </div>

        {/* Persistent Two-Column Studio */}
        <div className="grid grid-cols-1 gap-6 rounded-2xl border border-[#d0d7de] bg-[#ffffff] p-4 shadow-sm lg:grid-cols-[1fr_19rem] lg:p-6 dark:border-[#30363d] dark:bg-[#161b22]">
          {/* Left: Persistent Media Stage + Filmstrip */}
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex h-112 items-center justify-center overflow-hidden sm:h-128">
              {mode === "slideshow" ? (
                slidePreviewUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={slidePreviewUrl}
                    alt={`Slide ${slide + 1}`}
                    className={`max-h-full w-auto max-w-full rounded-lg object-contain shadow-md ${ASPECT_CLASS[aspect]}`}
                  />
                )
              ) : (
                <div
                  onClick={() => !exporting && setPlaying((p) => !p)}
                  className="group relative flex h-full w-full cursor-pointer items-center justify-center"
                >
                  <canvas
                    ref={videoCanvasRef}
                    className={`max-h-full max-w-full rounded-lg object-contain shadow-md ${ASPECT_CLASS[aspect]}`}
                  />
                  <div
                    className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${
                      playing ? "opacity-0" : "opacity-100"
                    }`}
                  >
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm">
                      {playing ? (
                        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <rect x="6" y="5" width="4" height="14" rx="1" />
                          <rect x="14" y="5" width="4" height="14" rx="1" />
                        </svg>
                      ) : (
                        <svg className="ml-0.5 h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M8 5.14v14l11-7-11-7z" />
                        </svg>
                      )}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Mode-Specific Controls */}
            {mode === "slideshow" ? (
              <div className="flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setSlide((s) => Math.max(0, s - 1))}
                  disabled={slide === 0}
                  className="cursor-pointer rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-3 py-1.5 text-xs font-semibold disabled:opacity-40 dark:border-[#30363d] dark:bg-[#0d1117]"
                >
                  Previous
                </button>
                <span className="font-mono text-xs text-[#656d76] dark:text-[#8b949e]">
                  Slide {slide + 1} of {STUDIO_CHAPTERS.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSlide((s) => Math.min(STUDIO_CHAPTERS.length - 1, s + 1))}
                  disabled={slide === STUDIO_CHAPTERS.length - 1}
                  className="cursor-pointer rounded-md border border-[#d0d7de] bg-[#f6f8fa] px-3 py-1.5 text-xs font-semibold disabled:opacity-40 dark:border-[#30363d] dark:bg-[#0d1117]"
                >
                  Next
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? "Pause" : "Play"}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#d0d7de] bg-[#f6f8fa] text-[#1f2328] dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3]"
                >
                  {playing ? (
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <rect x="6" y="5" width="4" height="14" rx="1" />
                      <rect x="14" y="5" width="4" height="14" rx="1" />
                    </svg>
                  ) : (
                    <svg className="ml-0.5 h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M8 5.14v14l11-7-11-7z" />
                    </svg>
                  )}
                </button>
                <div className="relative flex flex-1 items-center">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#d0d7de] dark:bg-[#30363d]">
                    <div
                      className="h-full rounded-full bg-[#1f883d] dark:bg-[#2ea043]"
                      style={{ width: `${(videoTime / YEARBOOK_DURATION) * 100}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={YEARBOOK_DURATION}
                    step={0.05}
                    value={videoTime}
                    disabled={exporting}
                    onChange={(e) => {
                      setPlaying(false);
                      setVideoTime(parseFloat(e.target.value));
                    }}
                    aria-label="Seek video"
                    className="absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent accent-[#1f883d] dark:accent-[#2ea043]"
                  />
                </div>
                <span className="font-mono text-xs tabular-nums text-[#656d76] dark:text-[#8b949e]">
                  0:{Math.floor(videoTime).toString().padStart(2, "0")} / 0:{YEARBOOK_DURATION}
                </span>
              </div>
            )}
          </div>

          {/* Right: Export Sidebar */}
          <aside className="flex flex-col justify-between gap-6 border-t border-[#d0d7de] pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0 dark:border-[#30363d]">
            <div className="space-y-5">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#8b949e]">
                  Export Settings
                </p>
              </div>

              {/* Aspect Ratio */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#656d76] dark:text-[#8b949e]">
                  Aspect ratio
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {(Object.keys(ASPECT_DIMENSIONS) as YearbookAspectRatio[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      disabled={exporting}
                      onClick={() => changeAspect(r)}
                      className={`cursor-pointer rounded-md border py-1.5 font-mono text-xs font-medium transition ${
                        aspect === r
                          ? "border-[#1f2328] bg-[#1f2328] text-white dark:border-[#e6edf3] dark:bg-[#e6edf3] dark:text-[#0d1117]"
                          : "border-[#d0d7de] bg-[#f6f8fa] text-[#656d76] dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#8b949e]"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Video Format Info */}
              {mode === "video" && (
                <div className="rounded-lg border border-[#d0d7de] bg-[#f6f8fa] px-3 py-2 font-mono text-xs text-[#656d76] dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#8b949e]">
                  Format: WebM · 30 FPS · {ASPECT_DIMENSIONS[aspect].width}×{ASPECT_DIMENSIONS[aspect].height}
                </div>
              )}

              {/* Primary Download Actions */}
              {mode === "slideshow" ? (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={downloadCurrentSlide}
                    className="w-full cursor-pointer rounded-lg bg-[#1f883d] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1a7f37] dark:bg-[#238636] dark:hover:bg-[#2ea043]"
                  >
                    Download current slide
                  </button>
                  <button
                    type="button"
                    onClick={() => void downloadAllZip()}
                    className="w-full cursor-pointer rounded-lg border border-[#d0d7de] bg-[#f6f8fa] px-4 py-2.5 text-xs font-semibold text-[#1f2328] transition hover:bg-[#eaeef2] dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3] dark:hover:bg-[#1c2128]"
                  >
                    Download all (.zip)
                  </button>
                </div>
              ) : exporting ? (
                <button
                  type="button"
                  onClick={() => abortRef.current?.abort()}
                  className="w-full cursor-pointer rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white"
                >
                  Cancel export ({exportPct}%)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleExportVideo()}
                  className="w-full cursor-pointer rounded-lg bg-[#1f883d] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1a7f37] dark:bg-[#238636] dark:hover:bg-[#2ea043]"
                >
                  Download video (.webm)
                </button>
              )}

              {/* Share Toolbar */}
              <div className="space-y-2 border-t border-[#d0d7de] pt-4 dark:border-[#30363d]">
                <p className="font-mono text-xs text-[#656d76] dark:text-[#8b949e]">
                  Share your Wrapped
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Share on Instagram"
                    onClick={() => void sharePoster("instagram")}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#d0d7de] bg-[#ffffff] text-[#656d76] transition hover:border-[#e1306c]/50 hover:text-[#e1306c] dark:border-[#30363d] dark:bg-[#1c2128] dark:text-[#8b949e] dark:hover:border-[#f472b6]/50 dark:hover:text-[#f472b6]"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-label="Share on X"
                    onClick={() => void sharePoster("x")}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#d0d7de] bg-[#ffffff] text-[#656d76] transition hover:border-[#1f2328]/50 hover:text-[#1f2328] dark:border-[#30363d] dark:bg-[#1c2128] dark:text-[#8b949e] dark:hover:border-[#e6edf3]/50 dark:hover:text-[#e6edf3]"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-label="Share on LinkedIn"
                    onClick={() => void sharePoster("linkedin")}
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

            <div className="border-t border-[#d0d7de] pt-4 dark:border-[#30363d]">
              <Link
                href="/"
                className="group flex items-center justify-between rounded-lg border border-[#d0d7de] bg-[#ffffff] px-3.5 py-2.5 text-xs font-semibold text-[#1f2328] shadow-xs transition hover:border-[#1f883d]/50 hover:bg-[#f6f8fa] dark:border-[#30363d] dark:bg-[#1c2128] dark:text-[#e6edf3] dark:hover:border-[#3fb950]/50 dark:hover:bg-[#21262d]"
              >
                <span>Unwrap another user</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5 text-[#656d76] transition-transform group-hover:translate-x-0.5 dark:text-[#8b949e]">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </Link>
            </div>
          </aside>
        </div>
      </main>

      {shareModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
          onClick={() => setShareModal(null)}
        >
          <div
            className="w-full max-w-md space-y-5 rounded-2xl border border-[#d0d7de] bg-[#ffffff] p-6 shadow-2xl dark:border-[#30363d] dark:bg-[#161b22]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#d0d7de] pb-4 dark:border-[#30363d]">
              <div>
                <span className="inline-block rounded-full bg-[#1f883d]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1f883d] dark:bg-[#2ea043]/15 dark:text-[#3fb950]">
                  #GitHubWrapped
                </span>
                <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#1f2328] dark:text-[#e6edf3]">
                  How to Share
                </h2>
                <p className="mt-0.5 text-xs text-[#656d76] dark:text-[#8b949e]">
                  Share your {data.rangeLabel} {mode === "video" ? "video" : "poster"} on{" "}
                  {shareModal === "instagram" ? "Instagram" : shareModal === "x" ? "X" : "LinkedIn"}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShareModal(null)}
                aria-label="Close"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-xs text-[#656d76] transition hover:bg-[#f6f8fa] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3 rounded-xl border border-[#d0d7de] bg-[#f6f8fa] p-3.5 dark:border-[#30363d] dark:bg-[#0d1117]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1f883d] font-mono text-xs font-bold text-white dark:bg-[#238636]">
                  1
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                    Download your {mode === "video" ? "video" : "poster"}
                  </p>
                  <button
                    type="button"
                    onClick={mode === "video" ? handleExportVideo : downloadCurrentSlide}
                    className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#d0d7de] bg-[#ffffff] px-3 py-1.5 text-xs font-semibold text-[#1f2328] transition hover:bg-[#eaeef2] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#e6edf3] dark:hover:bg-[#21262d]"
                  >
                    Download {mode === "video" ? "(.webm)" : "(.png)"}
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[#d0d7de] bg-[#f6f8fa] p-3.5 dark:border-[#30363d] dark:bg-[#0d1117]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1f883d] font-mono text-xs font-bold text-white dark:bg-[#238636]">
                  2
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                    Start a new post on {shareModal === "instagram" ? "Instagram" : shareModal === "x" ? "X" : "LinkedIn"}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const url =
                        shareModal === "instagram"
                          ? "https://www.instagram.com/"
                          : shareModal === "x"
                            ? "https://twitter.com/compose/post"
                            : "https://www.linkedin.com/feed/";
                      window.open(url, "_blank", "noopener,noreferrer");
                    }}
                    className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1f883d] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#1a7f37] dark:bg-[#238636] dark:hover:bg-[#2ea043]"
                  >
                    Open {shareModal === "instagram" ? "Instagram" : shareModal === "x" ? "X" : "LinkedIn"}
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[#d0d7de] bg-[#f6f8fa] p-3.5 dark:border-[#30363d] dark:bg-[#0d1117]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1f883d] font-mono text-xs font-bold text-white dark:bg-[#238636]">
                  3
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                    Upload &amp; paste your caption
                  </p>
                  <p className="mt-2 whitespace-pre-line rounded-lg border border-[#d0d7de] bg-[#ffffff] p-2.5 font-mono text-[11px] leading-relaxed text-[#656d76] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#8b949e]">
                    {`Wrapped up my ${data.rangeLabel} on GitHub!\n\n• ${data.totalContributions.toLocaleString()} contributions\n• ${data.bestStreak}-day longest streak\n• Top language: ${data.topLanguages[0]?.name ?? "Code"}\n\nhttps://github.com/${data.username}\n#GitHubWrapped`}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const caption = `Wrapped up my ${data.rangeLabel} on GitHub!\n\n• ${data.totalContributions.toLocaleString()} contributions\n• ${data.bestStreak}-day longest streak\n• Top language: ${data.topLanguages[0]?.name ?? "Code"}\n\nhttps://github.com/${data.username}\n#GitHubWrapped`;
                      navigator.clipboard.writeText(caption).catch(() => {});
                      setCopiedShare(true);
                    }}
                    className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#d0d7de] bg-[#ffffff] px-3 py-1.5 text-xs font-semibold text-[#1f2328] transition hover:bg-[#eaeef2] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#e6edf3] dark:hover:bg-[#21262d]"
                  >
                    {copiedShare ? "Copied!" : "Copy Caption"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
