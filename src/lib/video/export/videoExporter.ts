import type { YearbookAspectRatio } from "@/types/yearbook";
import { YEARBOOK_DURATION, YEARBOOK_FPS } from "../yearbook/config";
import type { YearbookEngine } from "../yearbook/book/yearbookScene";

export async function exportYearbookVideo(
  canvas: HTMLCanvasElement,
  engine: YearbookEngine,
  aspectRatio: YearbookAspectRatio,
  onProgress: (pct: number) => void,
  signal?: AbortSignal
): Promise<Blob> {
  const stream = canvas.captureStream(YEARBOOK_FPS);
  const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
    ? "video/webm;codecs=vp9"
    : "video/webm";

  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 6_000_000,
  });

  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const donePromise = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
    recorder.onerror = () => reject(new Error("Video recording failed."));
  });

  recorder.start();

  const totalFrames = YEARBOOK_DURATION * YEARBOOK_FPS;
  for (let frame = 0; frame <= totalFrames; frame++) {
    if (signal?.aborted) {
      recorder.stop();
      throw new Error("Export cancelled.");
    }
    const t = frame / YEARBOOK_FPS;
    engine.renderFrame(t, aspectRatio);
    onProgress(Math.round((frame / totalFrames) * 100));
    await new Promise((r) => setTimeout(r, 1000 / YEARBOOK_FPS));
  }

  recorder.stop();
  return donePromise;
}
