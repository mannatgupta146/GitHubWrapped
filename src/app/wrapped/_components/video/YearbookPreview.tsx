"use client";

import { useEffect, useRef, useState } from "react";
import type { GitHubWrappedData } from "@/types/github";
import { toYearbookData, type YearbookAspectRatio } from "@/types/yearbook";
import {
  ASPECT_DIMENSIONS,
  YEARBOOK_CHAPTERS,
  YEARBOOK_DURATION,
} from "@/lib/video/yearbook/config";
import { YearbookEngine } from "@/lib/video/yearbook/book/yearbookScene";
import { exportYearbookVideo } from "@/lib/video/export/videoExporter";

interface YearbookPreviewProps {
  data: GitHubWrappedData;
  onClose?: () => void;
}

export default function YearbookPreview({ data, onClose }: YearbookPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<YearbookEngine | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [aspectRatio, setAspectRatio] = useState<YearbookAspectRatio>("9:16");
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportPct, setExportPct] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new YearbookEngine(canvas, toYearbookData(data));
    engineRef.current = engine;
    engine.renderFrame(0, aspectRatio);
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  useEffect(() => {
    engineRef.current?.renderFrame(time, aspectRatio);
  }, [time, aspectRatio]);

  useEffect(() => {
    if (!playing || exporting) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTime((prev) => {
        const next = prev + dt;
        return next >= YEARBOOK_DURATION ? 0 : next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, exporting]);

  const handleExport = async () => {
    const canvas = canvasRef.current;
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
        aspectRatio,
        setExportPct,
        controller.signal
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `github-wrapped-${data.username}-yearbook.webm`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Cancelled or failed
    } finally {
      setExporting(false);
      abortRef.current = null;
    }
  };

  return (
    <div className="relative flex aspect-9/16 h-[calc(100vh-10rem)] max-h-172 w-auto max-w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#d0d7de] bg-[#0d1117] p-4 shadow-lg dark:border-[#30363d]">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8b949e]">
          3D Yearbook
        </span>
        <div className="flex items-center gap-1">
          {(Object.keys(ASPECT_DIMENSIONS) as YearbookAspectRatio[]).map((r) => (
            <button
              key={r}
              type="button"
              disabled={exporting}
              onClick={() => setAspectRatio(r)}
              className={`cursor-pointer rounded-md px-2 py-0.5 font-mono text-xs transition ${
                aspectRatio === r
                  ? "bg-[#e6edf3] font-semibold text-[#0d1117]"
                  : "text-[#8b949e] hover:text-[#e6edf3]"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* 3D Canvas Stage */}
      <div className="flex flex-1 items-center justify-center overflow-hidden py-2">
        <canvas
          ref={canvasRef}
          className="max-h-full w-auto max-w-full rounded-lg object-contain"
        />
      </div>

      {/* Playback & Export Controls */}
      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          disabled={exporting}
          onClick={() => setPlaying((p) => !p)}
          className="cursor-pointer rounded-md border border-[#30363d] bg-[#161b22] px-2.5 py-1 text-xs font-semibold text-[#e6edf3]"
        >
          {playing ? "Pause" : "Play"}
        </button>

        <input
          type="range"
          min={0}
          max={YEARBOOK_DURATION}
          step={0.05}
          value={time}
          disabled={exporting}
          onChange={(e) => {
            setPlaying(false);
            setTime(parseFloat(e.target.value));
          }}
          className="flex-1 accent-[#3fb950]"
        />

        <span className="font-mono text-xs tabular-nums text-[#8b949e]">
          {Math.round(time)}s
        </span>

        {exporting ? (
          <button
            type="button"
            onClick={() => abortRef.current?.abort()}
            className="cursor-pointer rounded-md bg-red-600 px-2.5 py-1 text-xs font-semibold text-white"
          >
            {exportPct}%
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void handleExport()}
            className="cursor-pointer rounded-md bg-[#238636] px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-[#2ea043]"
          >
            Export
          </button>
        )}
      </div>
    </div>
  );
}
