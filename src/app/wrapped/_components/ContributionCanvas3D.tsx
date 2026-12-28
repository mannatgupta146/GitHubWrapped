"use client";

import { useEffect, useRef, useState } from "react";

const COLS = 52;
const ROWS = 7;
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const LIGHT_COLORS: [number, number, number][] = [
  [0.92, 0.93, 0.94],
  [0.61, 0.91, 0.66],
  [0.25, 0.77, 0.39],
  [0.19, 0.63, 0.31],
  [0.13, 0.43, 0.22],
];

const DARK_COLORS: [number, number, number][] = [
  [0.13, 0.15, 0.18],
  [0.05, 0.27, 0.16],
  [0.0, 0.43, 0.2],
  [0.15, 0.65, 0.25],
  [0.22, 0.83, 0.33],
];

export default function ContributionCanvas3D({
  backgroundOnly = false,
}: {
  backgroundOnly?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: -100, y: -100, down: false, hold: 0 });
  const [selectedYear, setSelectedYear] = useState(2026);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl");
    if (!gl) return;

    const vsSource = `
      attribute vec2 a_pos;
      uniform vec2 u_res;
      uniform vec2 u_offset;
      uniform vec2 u_size;
      void main() {
        vec2 p = u_offset + a_pos * u_size;
        vec2 clip = (p / u_res) * 2.0 - 1.0;
        gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
      }
    `;
    const fsSource = `
      precision mediump float;
      uniform vec3 u_color;
      void main() {
        gl_FragColor = vec4(u_color, 1.0);
      }
    `;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSource));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSource));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uOffset = gl.getUniformLocation(prog, "u_offset");
    const uSize = gl.getUniformLocation(prog, "u_size");
    const uColor = gl.getUniformLocation(prog, "u_color");

    const hashLevel = (c: number, r: number) => {
      let h = (c * 73856093) ^ (r * 19349663) ^ (selectedYear * 83492791);
      h = ((h >>> 16) ^ h) * 0x45d9f3b;
      h = ((h >>> 16) ^ h) * 0x45d9f3b;
      h = (h >>> 16) ^ h;
      const v = (h >>> 0) / 4294967295;
      return v < 0.48 ? 0 : v < 0.7 ? 1 : v < 0.85 ? 2 : v < 0.94 ? 3 : 4;
    };

    const onWindowMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        pointerRef.current.x = e.clientX - rect.left;
        pointerRef.current.y = e.clientY - rect.top;
      } else {
        pointerRef.current.x = -100;
        pointerRef.current.y = -100;
      }
    };
    const onWindowDown = () => {
      pointerRef.current.down = true;
    };
    const onWindowUp = () => {
      pointerRef.current.down = false;
    };
    window.addEventListener("pointermove", onWindowMove);
    window.addEventListener("pointerdown", onWindowDown);
    window.addEventListener("pointerup", onWindowUp);

    let raf = 0;
    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);

      const isDark = document.documentElement.classList.contains("dark");
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uRes, w, h);

      if (pointerRef.current.down) {
        pointerRef.current.hold = Math.min(1, pointerRef.current.hold + 0.08);
      } else {
        pointerRef.current.hold = Math.max(0, pointerRef.current.hold - 0.1);
      }

      const pad = backgroundOnly ? 12 : 0;
      const gap = 4;
      const cellSize = backgroundOnly
        ? 18
        : Math.min(
            (w - gap * (COLS - 1)) / COLS,
            (h - gap * (ROWS - 1)) / ROWS
          );
      const cols = backgroundOnly
        ? Math.floor((w - pad * 2) / (cellSize + gap))
        : COLS;
      const rows = backgroundOnly
        ? Math.floor((h - pad * 2) / (cellSize + gap))
        : ROWS;
      const gridW = cols * cellSize + (cols - 1) * gap;
      const startX = (w - gridW) / 2;
      const startY = backgroundOnly
        ? (h - (rows * cellSize + (rows - 1) * gap)) / 2
        : 0;
      const palette = isDark ? DARK_COLORS : LIGHT_COLORS;

      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const x = startX + c * (cellSize + gap);
          const y = startY + r * (cellSize + gap);

          const dx = x + cellSize / 2 - pointerRef.current.x;
          const dy = y + cellSize / 2 - pointerRef.current.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const influence = Math.max(0, 1 - dist / 65);

          let lvl = hashLevel(c, r);
          if (influence > 0.25) {
            lvl = Math.min(4, lvl + (pointerRef.current.hold > 0.2 ? 2 : 1));
          }

          const col = palette[lvl];
          gl.uniform2f(uOffset, x, y);
          gl.uniform2f(uSize, cellSize, cellSize);
          gl.uniform3f(uColor, col[0], col[1], col[2]);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onWindowMove);
      window.removeEventListener("pointerdown", onWindowDown);
      window.removeEventListener("pointerup", onWindowUp);
    };
  }, [selectedYear]);

  if (backgroundOnly) {
    return (
      <canvas
        ref={canvasRef}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          pointerRef.current.x = e.clientX - rect.left;
          pointerRef.current.y = e.clientY - rect.top;
        }}
        onPointerDown={() => {
          pointerRef.current.down = true;
        }}
        onPointerUp={() => {
          pointerRef.current.down = false;
        }}
        onPointerLeave={() => {
          pointerRef.current.x = -100;
          pointerRef.current.y = -100;
          pointerRef.current.down = false;
        }}
        className="h-full w-full cursor-default touch-none"
      />
    );
  }

  return (
    <section className="space-y-4 border-t border-[#d0d7de] pt-12 dark:border-[#30363d]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#656d76] dark:text-[#8b949e]">
            Contribution Graph
          </p>
          <h2 className="text-2xl font-bold text-[#1f2328] dark:text-[#f0f6fc]">
            Hover &amp; hold to paint contributions
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          {[2026, 2025, 2024, 2023].map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => setSelectedYear(yr)}
              className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition ${
                selectedYear === yr
                  ? "bg-[#0969da] text-white dark:bg-[#1f6feb]"
                  : "border border-[#d0d7de] bg-[#f6f8fa] text-[#656d76] hover:text-[#1f2328] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#8b949e] dark:hover:text-[#f0f6fc]"
              }`}
            >
              {yr}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[#d0d7de] bg-[#ffffff] p-5 dark:border-[#30363d] dark:bg-[#0d1117]">
        {/* Month Labels */}
        <div className="mb-1.5 flex justify-between pl-8 text-[11px] text-[#656d76] dark:text-[#8b949e]">
          {MONTHS.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Weekday Labels */}
          <div className="flex h-24 flex-col justify-between py-1 text-[10px] text-[#656d76] dark:text-[#8b949e]">
            <span>Mon</span>
            <span>Wed</span>
            <span>Fri</span>
          </div>

          <canvas
            ref={canvasRef}
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              pointerRef.current.x = e.clientX - rect.left;
              pointerRef.current.y = e.clientY - rect.top;
            }}
            onPointerDown={() => {
              pointerRef.current.down = true;
            }}
            onPointerUp={() => {
              pointerRef.current.down = false;
            }}
            onPointerLeave={() => {
              pointerRef.current.x = -100;
              pointerRef.current.y = -100;
              pointerRef.current.down = false;
            }}
            className="h-26 w-full cursor-crosshair touch-none"
          />
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-[#656d76] dark:text-[#8b949e]">
          <span>Hover to highlight · Press &amp; hold for darker green</span>
          <div className="flex items-center gap-1">
            <span>Less</span>
            {[
              "bg-[#ebedf0] dark:bg-[#21262d]",
              "bg-[#9be9a8] dark:bg-[#0e4429]",
              "bg-[#40c463] dark:bg-[#006d32]",
              "bg-[#30a14e] dark:bg-[#26a641]",
              "bg-[#216e39] dark:bg-[#39d353]",
            ].map((cls, i) => (
              <span key={i} className={`h-2.5 w-2.5 rounded-xs ${cls}`} />
            ))}
            <span>More</span>
          </div>
        </div>
      </div>
    </section>
  );
}
