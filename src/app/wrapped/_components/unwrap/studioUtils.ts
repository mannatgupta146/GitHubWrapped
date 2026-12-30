import type { GitHubWrappedData } from "@/types/github";
import type { YearbookAspectRatio } from "@/types/yearbook";
import { ASPECT_DIMENSIONS } from "@/lib/video/yearbook/config";

export const STUDIO_CHAPTERS = [
  { id: "01", title: "Cover", tag: "INITIALIZING" },
  { id: "02", title: "Footprint", tag: "THE FOOTPRINT" },
  { id: "03", title: "Streak", tag: "UNBROKEN" },
  { id: "04", title: "Repos", tag: "THE BUILDER" },
  { id: "05", title: "Stack", tag: "YOUR STACK" },
  { id: "06", title: "Peak Hour", tag: "AFTER HOURS" },
  { id: "07", title: "Peak Month", tag: "PEAK PERFORMANCE" },
  { id: "08", title: "Receipt", tag: "SUMMARY" },
];

export function createZipBlob(files: { name: string; data: Uint8Array }[]): Blob {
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

export function renderPosterCanvas(
  data: GitHubWrappedData,
  slideIdx: number,
  aspect: YearbookAspectRatio,
  scale = 1,
  avatarImg?: HTMLImageElement | null
): HTMLCanvasElement {
  const base = ASPECT_DIMENSIONS[aspect];
  const w = Math.round(base.width * scale);
  const h = Math.round(base.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const bgColors = [
    "#0d1117",
    "#f3d2b3",
    "#f5f2eb",
    "#ff1e6e",
    "#bbf7d0",
    "#090d1f",
    "#f5f2eb",
    "#f5f2eb",
  ];
  const isLight = [false, true, true, false, true, false, true, true][slideIdx] ?? false;
  ctx.fillStyle = bgColors[slideIdx] ?? "#0d1117";
  ctx.fillRect(0, 0, w, h);

  const s = Math.min(w, h) / 1080;
  const pad = Math.round(72 * s);
  const ch = STUDIO_CHAPTERS[slideIdx] ?? STUDIO_CHAPTERS[0];

  // Top header
  ctx.fillStyle = isLight ? "#656d76" : "rgba(255,255,255,0.65)";
  ctx.font = `600 ${Math.round(24 * s)}px monospace`;
  ctx.fillText(ch.tag, pad, pad + Math.round(20 * s));
  ctx.textAlign = "right";
  ctx.fillText(`@${data.username}`, w - pad, pad + Math.round(20 * s));
  ctx.textAlign = "left";

  if (slideIdx === 0) {
    // 01: Concentric rings + Cover
    const cx = w / 2;
    const cy = h * 0.42;
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = Math.max(1, 2 * s);
    [160, 240, 320].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r * s, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.textAlign = "center";
    ctx.fillStyle = "#3fb950";
    ctx.font = `700 ${Math.round(30 * s)}px monospace`;
    ctx.fillText(`@${data.username}`, cx, cy - Math.round(40 * s));

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(88 * s)}px sans-serif`;
    ctx.fillText(`Your ${data.rangeLabel},`, cx, cy + Math.round(55 * s));

    ctx.fillStyle = "#fbbf24";
    ctx.font = `300 ${Math.round(74 * s)}px sans-serif`;
    ctx.fillText("developed.", cx, cy + Math.round(135 * s));

    ctx.fillStyle = "#8b949e";
    ctx.font = `600 ${Math.round(28 * s)}px monospace`;
    ctx.fillText(`${data.totalContributions.toLocaleString()} contributions`, cx, cy + Math.round(220 * s));
    ctx.textAlign = "left";
  } else if (slideIdx === 1) {
    // 02: The bits in between (Timeline)
    ctx.fillStyle = "#1f2328";
    ctx.font = `900 ${Math.round(68 * s)}px sans-serif`;
    ctx.fillText("The bits", pad, Math.round(h * 0.24));
    ctx.fillStyle = "#c84b18";
    ctx.font = `300 ${Math.round(64 * s)}px sans-serif`;
    ctx.fillText("in between.", pad, Math.round(h * 0.31));

    const items = [
      [`Active footprint · ${data.rangeLabel}`, `${data.activeDays} days of building`],
      ["Code shipped", `${data.commitsCount.toLocaleString()} recent commits`],
      ["Collaboration", `${data.prsCount} pull requests opened`],
      ["Community", `${data.followers.toLocaleString()} followers`],
    ];
    const lineX = pad + Math.round(16 * s);
    const startY = Math.round(h * 0.42);
    const stepY = Math.round(110 * s);
    ctx.strokeStyle = "rgba(200,75,24,0.35)";
    ctx.lineWidth = Math.max(2, 4 * s);
    ctx.beginPath();
    ctx.moveTo(lineX, startY);
    ctx.lineTo(lineX, startY + (items.length - 1) * stepY);
    ctx.stroke();

    items.forEach(([meta, title], idx) => {
      const y = startY + idx * stepY;
      ctx.fillStyle = "#f3d2b3";
      ctx.strokeStyle = "#c84b18";
      ctx.lineWidth = Math.max(2, 4 * s);
      ctx.beginPath();
      ctx.arc(lineX, y, Math.round(10 * s), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#656d76";
      ctx.font = `500 ${Math.round(24 * s)}px monospace`;
      ctx.fillText(meta, lineX + Math.round(36 * s), y - Math.round(6 * s));
      ctx.fillStyle = "#1f2328";
      ctx.font = `700 ${Math.round(34 * s)}px sans-serif`;
      ctx.fillText(title, lineX + Math.round(36 * s), y + Math.round(32 * s));
    });
  } else if (slideIdx === 2) {
    // 03: Longest unbroken streak + 12-tile chain
    ctx.fillStyle = "#656d76";
    ctx.font = `500 ${Math.round(28 * s)}px sans-serif`;
    ctx.fillText("Longest unbroken chain", pad, Math.round(h * 0.36));

    ctx.fillStyle = "#1a7f37";
    ctx.font = `900 ${Math.round(96 * s)}px monospace`;
    ctx.fillText(`${data.bestStreak} days`, pad, Math.round(h * 0.45));

    const tileW = (w - pad * 2 - 11 * Math.round(10 * s)) / 12;
    const tileY = Math.round(h * 0.50);
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = `rgba(26, 127, 55, ${0.35 + (i / 11) * 0.65})`;
      ctx.fillRect(pad + i * (tileW + Math.round(10 * s)), tileY, tileW, Math.round(52 * s));
    }
  } else if (slideIdx === 3) {
    // 04: Repositories & open-source impact (#ff1e6e)
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(64 * s)}px sans-serif`;
    ctx.fillText("Repositories", pad, Math.round(h * 0.28));
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = `300 ${Math.round(48 * s)}px sans-serif`;
    ctx.fillText("& open-source impact.", pad, Math.round(h * 0.34));

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(108 * s)}px monospace`;
    ctx.fillText(data.publicRepos.toLocaleString(), pad, Math.round(h * 0.50));

    ctx.font = `600 ${Math.round(28 * s)}px monospace`;
    ctx.fillText(`Lifetime stars: ${data.totalStars.toLocaleString()}`, pad, Math.round(h * 0.64));
    ctx.fillText(`Lifetime forks: ${data.totalForks.toLocaleString()}`, pad, Math.round(h * 0.70));
  } else if (slideIdx === 4) {
    // 05: Languages (#bbf7d0)
    const primary = data.topLanguages[0];
    ctx.fillStyle = "#1f2328";
    ctx.font = `900 ${Math.round(76 * s)}px sans-serif`;
    ctx.fillText(primary?.name ?? "Mixed", pad, Math.round(h * 0.30));
    ctx.font = `700 ${Math.round(36 * s)}px monospace`;
    ctx.fillText(`${primary?.percentage ?? 0}% primary language`, pad, Math.round(h * 0.36));

    data.topLanguages.slice(0, 5).forEach((lang, idx) => {
      const y = Math.round(h * 0.46) + idx * Math.round(80 * s);
      ctx.fillStyle = "#1f2328";
      ctx.font = `600 ${Math.round(28 * s)}px monospace`;
      ctx.fillText(lang.name, pad, y);
      ctx.textAlign = "right";
      ctx.fillText(`${lang.percentage}%`, w - pad, y);
      ctx.textAlign = "left";

      ctx.fillStyle = "rgba(31,35,40,0.12)";
      ctx.fillRect(pad, y + Math.round(14 * s), w - pad * 2, Math.round(14 * s));
      ctx.fillStyle = lang.color;
      ctx.fillRect(pad, y + Math.round(14 * s), ((w - pad * 2) * lang.percentage) / 100, Math.round(14 * s));
    });
  } else if (slideIdx === 5) {
    // 06: Peak Hour Dual-Ring Clock (#090d1f)
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.font = `500 ${Math.round(28 * s)}px sans-serif`;
    ctx.fillText("You were most alive at", pad, Math.round(h * 0.22));
    ctx.fillStyle = "#fbbf24";
    ctx.font = `900 ${Math.round(92 * s)}px monospace`;
    ctx.fillText(data.peakHourLabel, pad, Math.round(h * 0.31));

    const cx = w / 2;
    const cy = Math.round(h * 0.54);
    const radius = Math.round(160 * s);
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = Math.max(1, 2 * s);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // 12-hour outer & inner ticks
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = "rgba(251,191,36,0.45)";
      ctx.lineWidth = Math.max(2, 5 * s);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * radius * 0.78, cy + Math.sin(a) * radius * 0.78);
      ctx.lineTo(cx + Math.cos(a) * radius * 0.9, cy + Math.sin(a) * radius * 0.9);
      ctx.stroke();
    }

    const angle = ((data.peakHour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = Math.max(3, 8 * s);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * radius * 0.72, cy + Math.sin(angle) * radius * 0.72);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = `600 ${Math.round(26 * s)}px monospace`;
    ctx.fillText(`${data.busiestWeekday} · ${data.lateNightPct}% late-night`, pad, Math.round(h * 0.80));
  } else if (slideIdx === 6) {
    // 07: Peak Month Bar Chart (#f5f2eb)
    ctx.fillStyle = "#1f2328";
    ctx.font = `900 ${Math.round(74 * s)}px sans-serif`;
    ctx.fillText(data.busiestMonth, pad, Math.round(h * 0.25));
    ctx.fillStyle = "#2538ff";
    ctx.font = `800 ${Math.round(54 * s)}px sans-serif`;
    ctx.fillText("ran the show.", pad, Math.round(h * 0.31));

    const maxM = Math.max(1, ...data.monthlyActivity);
    const barW = (w - pad * 2 - 11 * Math.round(12 * s)) / 12;
    const baseY = Math.round(h * 0.72);
    const maxBarH = Math.round(h * 0.28);
    const months = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
    data.monthlyActivity.forEach((val, idx) => {
      const bh = Math.max(Math.round(16 * s), Math.round((val / maxM) * maxBarH));
      const bx = pad + idx * (barW + Math.round(12 * s));
      ctx.fillStyle = val === maxM && val > 0 ? "#2538ff" : "#d6d0c4";
      ctx.fillRect(bx, baseY - bh, barW, bh);
      ctx.fillStyle = "#656d76";
      ctx.font = `600 ${Math.round(20 * s)}px monospace`;
      ctx.textAlign = "center";
      ctx.fillText(months[idx], bx + barW / 2, baseY + Math.round(30 * s));
      ctx.textAlign = "left";
    });
  } else {
    // 08: Receipt Poster on dark backdrop
    ctx.fillStyle = "#0d1117";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#c9d1d9";
    ctx.font = `500 ${Math.round(24 * s)}px sans-serif`;
    ctx.fillText("That's a wrap", pad, Math.round(64 * s));
    ctx.textAlign = "right";
    ctx.fillText(data.rangeLabel, w - pad, Math.round(64 * s));
    ctx.textAlign = "left";

    const rx = Math.round(64 * s);
    const ry = Math.round(96 * s);
    const rw = w - rx * 2;
    const rh = h - ry - Math.round(64 * s);
    ctx.fillStyle = "#f5f2eb";
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, Math.round(24 * s));
    ctx.fill();

    const rPad = rx + Math.round(48 * s);
    const rRight = rx + rw - Math.round(48 * s);

    ctx.fillStyle = "#1f2328";
    ctx.font = `900 ${Math.round(58 * s)}px sans-serif`;
    ctx.fillText("GitHub wrapped", rPad, ry + Math.round(88 * s));
    ctx.fillText(data.rangeLabel, rPad, ry + Math.round(150 * s));

    ctx.fillStyle = "#1a7f37";
    ctx.font = `600 ${Math.round(26 * s)}px monospace`;
    ctx.fillText(`@${data.username}`, rPad, ry + Math.round(196 * s));

    if (avatarImg && avatarImg.complete && avatarImg.naturalWidth > 0) {
      const avSize = Math.round(108 * s);
      const avX = rRight - avSize;
      const avY = ry + Math.round(48 * s);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(avX, avY, avSize, avSize, Math.round(18 * s));
      ctx.clip();
      ctx.drawImage(avatarImg, avX, avY, avSize, avSize);
      ctx.restore();
    }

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
    const dividerY = ry + rh - Math.round(212 * s);
    const startY = ry + Math.round(275 * s);
    const availH = Math.max(Math.round(240 * s), dividerY - startY - Math.round(26 * s));
    const stepY = Math.min(Math.floor(availH / Math.max(1, rows.length - 1)), Math.round(92 * s));

    // Dashed divider above rows
    ctx.strokeStyle = "#c7c2b8";
    ctx.lineWidth = Math.max(1, 2 * s);
    ctx.setLineDash([6 * s, 6 * s]);
    ctx.beginPath();
    ctx.moveTo(rPad, ry + Math.round(222 * s));
    ctx.lineTo(rRight, ry + Math.round(222 * s));
    ctx.stroke();
    ctx.setLineDash([]);

    const isSquare = aspect === "1:1";
    rows.forEach(([label, val], idx) => {
      const y = startY + idx * stepY;
      ctx.fillStyle = "#4b5563";
      ctx.font = `600 ${Math.round((isSquare ? 34 : 38) * s)}px monospace`;
      ctx.fillText(label, rPad, y);
      const labelW = ctx.measureText(label).width;

      ctx.fillStyle = "#1f2328";
      ctx.font = `800 ${Math.round((isSquare ? 36 : 42) * s)}px monospace`;
      const valW = ctx.measureText(val).width;
      ctx.textAlign = "right";
      ctx.fillText(val, rRight, y);
      ctx.textAlign = "left";

      // Dotted leader line between label and value
      const dotStart = rPad + labelW + Math.round(14 * s);
      const dotEnd = rRight - valW - Math.round(14 * s);
      if (dotEnd > dotStart + Math.round(16 * s)) {
        ctx.strokeStyle = "#c7c2b8";
        ctx.lineWidth = Math.max(1, 2 * s);
        ctx.setLineDash([3 * s, 6 * s]);
        ctx.beginPath();
        ctx.moveTo(dotStart, y - Math.round(6 * s));
        ctx.lineTo(dotEnd, y - Math.round(6 * s));
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });

    // Dashed divider above total
    ctx.strokeStyle = "#c7c2b8";
    ctx.lineWidth = Math.max(1, 2 * s);
    ctx.setLineDash([6 * s, 6 * s]);
    ctx.beginPath();
    ctx.moveTo(rPad, dividerY);
    ctx.lineTo(rRight, dividerY);
    ctx.stroke();
    ctx.setLineDash([]);

    const totalY = ry + rh - Math.round(135 * s);
    ctx.fillStyle = "#656d76";
    ctx.font = `700 ${Math.round(30 * s)}px monospace`;
    ctx.fillText("TOTAL CONTRIBUTIONS", rPad, totalY);

    ctx.fillStyle = "#1f2328";
    ctx.font = `900 ${Math.round(72 * s)}px monospace`;
    ctx.textAlign = "right";
    ctx.fillText(data.totalContributions.toLocaleString(), rRight, totalY + Math.round(8 * s));
    ctx.textAlign = "left";

    const bars = [3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 4, 2, 1, 2, 3, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1];
    const barUnit = Math.max(2, Math.round(5.5 * s));
    let bx = rPad;
    const by = ry + rh - Math.round(92 * s);
    const barH = Math.round(48 * s);
    ctx.fillStyle = "#1f2328";
    let barIdx = 0;
    while (bx + barUnit < rRight) {
      const bw = bars[barIdx % bars.length];
      const drawW = Math.min(bw * barUnit, rRight - bx);
      ctx.fillRect(bx, by, drawW, barH);
      bx += (bw + 1.5) * barUnit;
      barIdx++;
    }
  }

  return canvas;
}
