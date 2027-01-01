import { ArrayBufferTarget, Muxer } from "webm-muxer";
import type { YearbookAspectRatio } from "@/types/yearbook";
import { ASPECT_DIMENSIONS, YEARBOOK_DURATION, YEARBOOK_FPS } from "../yearbook/config";
import type { YearbookEngine } from "../yearbook/book/yearbookScene";

export async function exportYearbookVideo(
  canvas: HTMLCanvasElement,
  engine: YearbookEngine,
  aspectRatio: YearbookAspectRatio,
  onProgress: (pct: number) => void,
  signal?: AbortSignal
): Promise<Blob> {
  const dim = ASPECT_DIMENSIONS[aspectRatio];
  const totalFrames = YEARBOOK_DURATION * YEARBOOK_FPS;

  // Deterministic WebCodecs + WebM Muxer pipeline (always exact 40.00s)
  if (typeof VideoEncoder !== "undefined" && typeof VideoFrame !== "undefined") {
    const target = new ArrayBufferTarget();
    const muxer = new Muxer({
      target,
      video: {
        codec: "V_VP8",
        width: dim.width,
        height: dim.height,
        frameRate: YEARBOOK_FPS,
      },
    });

    const encoder = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (err) => {
        throw err;
      },
    });

    encoder.configure({
      codec: "vp8",
      width: dim.width,
      height: dim.height,
      bitrate: 6_000_000,
      framerate: YEARBOOK_FPS,
    });

    for (let frame = 0; frame < totalFrames; frame++) {
      if (signal?.aborted) {
        encoder.close();
        throw new Error("Export cancelled.");
      }

      // Queue backpressure
      while (encoder.encodeQueueSize > 8) {
        await new Promise((r) => setTimeout(r, 4));
      }

      const t = frame / YEARBOOK_FPS;
      engine.renderFrame(t, aspectRatio);

      const timestamp = Math.round((frame * 1_000_000) / YEARBOOK_FPS);
      const nextTimestamp = Math.round(((frame + 1) * 1_000_000) / YEARBOOK_FPS);
      const vf = new VideoFrame(canvas, {
        timestamp,
        duration: nextTimestamp - timestamp,
      });

      encoder.encode(vf, { keyFrame: frame % (YEARBOOK_FPS * 2) === 0 });
      vf.close();

      onProgress(Math.round(((frame + 1) / totalFrames) * 100));
      if (frame % 6 === 0) {
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    await encoder.flush();
    encoder.close();
    muxer.finalize();
    return new Blob([target.buffer], { type: "video/webm" });
  }

  // Fallback for browsers without WebCodecs
  const stream = canvas.captureStream(0);
  const track = stream.getVideoTracks()[0] as MediaStreamTrack & {
    requestFrame?: () => void;
  };
  const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp8")
    ? "video/webm;codecs=vp8"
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
  for (let frame = 0; frame < totalFrames; frame++) {
    if (signal?.aborted) {
      recorder.stop();
      throw new Error("Export cancelled.");
    }
    engine.renderFrame(frame / YEARBOOK_FPS, aspectRatio);
    track?.requestFrame?.();
    onProgress(Math.round(((frame + 1) / totalFrames) * 100));
    await new Promise((r) => setTimeout(r, 1000 / YEARBOOK_FPS));
  }
  recorder.stop();
  return donePromise;
}
