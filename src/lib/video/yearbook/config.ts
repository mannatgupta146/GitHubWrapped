import type { YearbookAspectRatio, YearbookChapterInfo } from "@/types/yearbook";

export const YEARBOOK_DURATION = 40;
export const YEARBOOK_FPS = 30;

export const ASPECT_DIMENSIONS: Record<
  YearbookAspectRatio,
  { width: number; height: number; label: string }
> = {
  "16:9": { width: 1920, height: 1080, label: "16:9 Landscape" },
  "9:16": { width: 1080, height: 1920, label: "9:16 Portrait" },
  "4:5": { width: 1080, height: 1350, label: "4:5 Feed" },
  "1:1": { width: 1080, height: 1080, label: "1:1 Square" },
};

export const YEARBOOK_CHAPTERS: YearbookChapterInfo[] = [
  { id: 0, title: "The Cover", subtitle: "A Year in Code", startSec: 0, endSec: 4 },
  { id: 1, title: "Developer Identity", subtitle: "Chapter 01", startSec: 4, endSec: 8 },
  { id: 2, title: "Every Contribution", subtitle: "Chapter 02", startSec: 8, endSec: 13 },
  { id: 3, title: "Things You Built", subtitle: "Chapter 03", startSec: 13, endSec: 18 },
  { id: 4, title: "Languages You Speak", subtitle: "Chapter 04", startSec: 18, endSec: 23 },
  { id: 5, title: "Art of Consistency", subtitle: "Chapter 05", startSec: 23, endSec: 27 },
  { id: 6, title: "Better Together", subtitle: "Chapter 06", startSec: 27, endSec: 31 },
  { id: 7, title: "Behind the Screen", subtitle: "Chapter 07", startSec: 31, endSec: 35 },
  { id: 8, title: "The Final Chapter", subtitle: "Closing", startSec: 35, endSec: 40 },
];
