import * as THREE from "three";
import type { YearbookAspectRatio, YearbookData } from "@/types/yearbook";
import { ASPECT_DIMENSIONS } from "../config";

const SCENES = [
  { start: 0, end: 4, tag: "CAPTURE 01 / IDENTITY" },
  { start: 4, end: 8, tag: "CAPTURE 02 / THE WORK" },
  { start: 8, end: 12, tag: "CAPTURE 03 / CONTRIBUTIONS" },
  { start: 12, end: 16, tag: "CAPTURE 04 / TOOLKIT" },
  { start: 16, end: 20, tag: "CAPTURE 05 / PROJECTS" },
  { start: 20, end: 24, tag: "CAPTURE 06 / CONSISTENCY" },
  { start: 24, end: 28, tag: "CAPTURE 07 / COLLABORATION" },
  { start: 28, end: 32, tag: "CAPTURE 08 / AFTER HOURS" },
  { start: 32, end: 36, tag: "CAPTURE 09 / CAMERA ROLL" },
];

function makeBookCoverTexture(name: string, pct: number, color: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 180;
  c.height = 950;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 180, 950);
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.fillRect(0, 0, 16, 950);
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 24, 144, 902);

  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.save();
  ctx.translate(92, 475);
  ctx.rotate(-Math.PI / 2);
  ctx.font = "700 44px sans-serif";
  ctx.fillText(`${name}  ·  ${pct}%`, 0, 0, 820);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeClockFaceTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#f4f1e8";
  ctx.beginPath();
  ctx.arc(256, 256, 250, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#272c29";
  ctx.lineWidth = 14;
  ctx.stroke();

  ctx.fillStyle = "#272c29";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 1; i <= 12; i++) {
    const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const r = 196;
    ctx.font = i % 3 === 0 ? "700 36px sans-serif" : "600 22px monospace";
    ctx.fillText(String(i), 256 + Math.cos(ang) * r, 256 + Math.sin(ang) * r);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  weight: string,
  family: string
): number {
  let size = startSize;
  while (size > 24) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 4;
  }
  return size;
}

function makeLaptopDeckTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 700;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#b6b9b4";
  ctx.fillRect(0, 0, 1024, 700);

  // Recessed keyboard well
  ctx.fillStyle = "#8e928d";
  ctx.fillRect(92, 42, 840, 340);

  // Individual dark chiclet keys with printed legends
  const keyRows = [
    ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "del"],
    ["tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\"],
    ["caps", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "ret", ""],
    ["shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "shf", "", ""],
    ["fn", "ctrl", "opt", "cmd", "", "", "", "", "", "", "cmd", "opt", "◀", "▶"],
  ];
  const keyW = 50;
  const keyH = 54;
  const gap = 8;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let r = 0; r < keyRows.length; r++) {
    for (let col = 0; col < 14; col++) {
      if (r === 4 && col >= 4 && col <= 9) {
        if (col === 4) {
          const sx = 106 + col * (keyW + gap);
          const sy = 56 + r * (keyH + gap);
          const sw = keyW * 6 + gap * 5;
          ctx.fillStyle = "#1f2328";
          ctx.fillRect(sx, sy, sw, keyH);
        }
        continue;
      }
      const label = keyRows[r][col] ?? "";
      if (!label && (r === 2 || r === 3)) continue;
      const kx = 106 + col * (keyW + gap);
      const ky = 56 + r * (keyH + gap);
      ctx.fillStyle = "#1f2328";
      ctx.fillRect(kx, ky, keyW, keyH);
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      ctx.font = label.length > 1 ? "600 12px monospace" : "600 18px sans-serif";
      ctx.fillText(label, kx + keyW / 2, ky + keyH / 2);
    }
  }

  // Trackpad
  ctx.fillStyle = "#a2a6a1";
  ctx.fillRect(332, 420, 360, 230);
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.lineWidth = 3;
  ctx.strokeRect(332, 420, 360, 230);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeLaptopScreenTexture(data: YearbookData): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0d1117";
  ctx.fillRect(0, 0, 1024, 640);

  // Top bar
  ctx.fillStyle = "#161b22";
  ctx.fillRect(0, 0, 1024, 64);
  ctx.fillStyle = "#34784d";
  ctx.beginPath();
  ctx.arc(48, 32, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e6edf3";
  ctx.font = "600 26px monospace";
  ctx.fillText(`github.com/${data.username}`, 80, 41);

  // Profile summary
  ctx.fillStyle = "#e6edf3";
  ctx.font = "700 54px sans-serif";
  ctx.fillText(data.name || data.username, 64, 180);
  ctx.fillStyle = "#8b949e";
  ctx.font = "500 32px monospace";
  ctx.fillText(`@${data.username} · ${data.yearsOnGitHub} yrs on GitHub`, 64, 232);

  // Top Repository & Key Stats (no duplicate contribution graph)
  ctx.fillStyle = "#161b22";
  ctx.fillRect(64, 280, 896, 290);
  ctx.strokeStyle = "#30363d";
  ctx.lineWidth = 3;
  ctx.strokeRect(64, 280, 896, 290);

  ctx.fillStyle = "#3fb950";
  ctx.font = "600 24px monospace";
  ctx.fillText("FEATURED REPOSITORY", 96, 336);

  ctx.fillStyle = "#e6edf3";
  ctx.font = "700 44px sans-serif";
  ctx.fillText(data.topRepo?.name ?? `${data.publicRepos} Public Repos`, 96, 398, 830);

  ctx.fillStyle = "#8b949e";
  ctx.font = "500 28px monospace";
  ctx.fillText(
    data.topRepo
      ? `★ ${data.topRepo.stars.toLocaleString()} stars  ·  ${data.topRepo.language || "Code"}  ·  ${data.followers.toLocaleString()} followers`
      : `${data.totalStars.toLocaleString()} stars  ·  ${data.followers.toLocaleString()} followers`,
    96,
    462,
    830
  );

  ctx.fillStyle = "#58a6ff";
  ctx.font = "600 24px monospace";
  ctx.fillText(
    `Top language: ${data.topLanguages[0]?.name ?? "Code"} (${data.topLanguages[0]?.percentage ?? 0}%)`,
    96,
    522
  );

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class YearbookEngine {
  private outputCanvas: HTMLCanvasElement;
  private outputCtx: CanvasRenderingContext2D;
  private glCanvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private data: YearbookData;

  private laptopLid: THREE.Group;
  private keys: THREE.Mesh[] = [];
  private heatmapMesh: THREE.InstancedMesh;
  private clockHand: THREE.Mesh;
  private deskLampLight: THREE.PointLight;
  private sunLight: THREE.DirectionalLight;
  private instantCam: THREE.Group;
  private ejectedPhoto: THREE.Mesh;
  private collageGroup: THREE.Group;
  private photoMeshes: THREE.Mesh[] = [];
  private capturedPhotos: boolean[] = new Array(8).fill(false);

  constructor(canvas: HTMLCanvasElement, data: YearbookData) {
    this.outputCanvas = canvas;
    this.outputCtx = canvas.getContext("2d")!;
    this.glCanvas = document.createElement("canvas");
    this.data = data;
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.glCanvas,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#1c1917");

    this.camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 100);

    // Lighting: warm sunrise window + soft ambient + desk lamp
    const hemi = new THREE.HemisphereLight("#f5efe6", "#27272a", 0.7);
    this.scene.add(hemi);

    this.sunLight = new THREE.DirectionalLight("#ffd8a8", 1.9);
    this.sunLight.position.set(-5, 6, 4);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.scene.add(this.sunLight);

    this.deskLampLight = new THREE.PointLight("#ffb703", 0, 8);
    this.deskLampLight.position.set(2.4, 2.2, -1.2);
    this.scene.add(this.deskLampLight);

    // Walnut Desk with wood-grain texture
    const deskCanvas = document.createElement("canvas");
    deskCanvas.width = 512;
    deskCanvas.height = 512;
    const dCtx = deskCanvas.getContext("2d")!;
    dCtx.fillStyle = "#5c4033";
    dCtx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 3) {
      dCtx.fillStyle = y % 6 === 0 ? "rgba(255,228,196,0.04)" : "rgba(20,10,5,0.07)";
      dCtx.fillRect(0, y, 512, 2);
    }
    const deskTex = new THREE.CanvasTexture(deskCanvas);
    deskTex.wrapS = THREE.RepeatWrapping;
    deskTex.wrapT = THREE.RepeatWrapping;
    deskTex.repeat.set(4, 2);
    deskTex.colorSpace = THREE.SRGBColorSpace;

    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.2, 8),
      new THREE.MeshStandardMaterial({ map: deskTex, roughness: 0.45, metalness: 0.05 })
    );
    desk.position.set(0, -0.1, 0);
    desk.receiveShadow = true;
    this.scene.add(desk);

    // Back Wall with subtle plaster texture
    const wallCanvas = document.createElement("canvas");
    wallCanvas.width = 256;
    wallCanvas.height = 256;
    const wCtx = wallCanvas.getContext("2d")!;
    wCtx.fillStyle = "#e8dcc8";
    wCtx.fillRect(0, 0, 256, 256);
    wCtx.fillStyle = "rgba(41,44,41,0.025)";
    for (let i = 0; i < 600; i++) {
      wCtx.fillRect((i * 73) % 256, (i * 41) % 256, 2, 2);
    }
    const wallTex = new THREE.CanvasTexture(wallCanvas);
    wallTex.wrapS = THREE.RepeatWrapping;
    wallTex.wrapT = THREE.RepeatWrapping;
    wallTex.repeat.set(6, 3);
    wallTex.colorSpace = THREE.SRGBColorSpace;

    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 9),
      new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 })
    );
    wall.position.set(0, 4.3, -3.2);
    wall.receiveShadow = true;
    this.scene.add(wall);

    // 1. Instant Camera (hero prop)
    this.instantCam = new THREE.Group();
    const camBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.65, 0.75),
      new THREE.MeshStandardMaterial({ color: "#f4f1e8", roughness: 0.4 })
    );
    camBody.castShadow = true;
    this.instantCam.add(camBody);

    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.24, 0.22, 24),
      new THREE.MeshStandardMaterial({ color: "#272c29", roughness: 0.25, metalness: 0.6 })
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0.04, 0.42);
    this.instantCam.add(lens);

    this.ejectedPhoto = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.01, 0.68),
      new THREE.MeshStandardMaterial({ color: "#f4f1e8", roughness: 0.35 })
    );
    this.ejectedPhoto.position.set(0, -0.22, 0.55);
    this.instantCam.add(this.ejectedPhoto);
    this.instantCam.position.set(-2.4, 0.33, 0.6);
    this.instantCam.rotation.y = 0.35;
    this.scene.add(this.instantCam);

    // 2. Laptop with realistic keyboard + trackpad deck & animated lid
    const deckTex = makeLaptopDeckTexture();
    const laptopBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.06, 1.25),
      [
        new THREE.MeshStandardMaterial({ color: "#b6b9b4", roughness: 0.3, metalness: 0.75 }),
        new THREE.MeshStandardMaterial({ color: "#b6b9b4", roughness: 0.3, metalness: 0.75 }),
        new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.35, metalness: 0.55 }),
        new THREE.MeshStandardMaterial({ color: "#b6b9b4", roughness: 0.3, metalness: 0.75 }),
        new THREE.MeshStandardMaterial({ color: "#b6b9b4", roughness: 0.3, metalness: 0.75 }),
        new THREE.MeshStandardMaterial({ color: "#b6b9b4", roughness: 0.3, metalness: 0.75 }),
      ]
    );
    laptopBase.position.set(-0.5, 0.03, 0.2);
    laptopBase.castShadow = true;
    laptopBase.name = "laptopBase";
    this.scene.add(laptopBase);

    this.laptopLid = new THREE.Group();
    this.laptopLid.position.set(-0.5, 0.06, -0.42);
    const screenTex = makeLaptopScreenTexture(data);
    const lidMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 1.15, 0.04),
      [
        new THREE.MeshStandardMaterial({ color: "#b6b9b4", roughness: 0.3, metalness: 0.75 }),
        new THREE.MeshStandardMaterial({ color: "#b6b9b4", roughness: 0.3, metalness: 0.75 }),
        new THREE.MeshStandardMaterial({ color: "#b6b9b4", roughness: 0.3, metalness: 0.75 }),
        new THREE.MeshStandardMaterial({ color: "#b6b9b4", roughness: 0.3, metalness: 0.75 }),
        new THREE.MeshStandardMaterial({ map: screenTex, emissiveMap: screenTex, emissive: "#ffffff", emissiveIntensity: 0.45, roughness: 0.2 }),
        new THREE.MeshStandardMaterial({ color: "#b6b9b4", roughness: 0.3, metalness: 0.75 }),
      ]
    );
    lidMesh.position.set(0, 0.57, 0);
    lidMesh.castShadow = true;
    this.laptopLid.add(lidMesh);
    this.scene.add(this.laptopLid);

    // 3. Mechanical Keyboard with printed QWERTY keycaps
    const kbGroup = new THREE.Group();
    kbGroup.position.set(1.8, 0.04, 0.8);
    kbGroup.name = "kbGroup";
    const kbBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.07, 0.68),
      new THREE.MeshStandardMaterial({ color: "#1f2328", roughness: 0.4, metalness: 0.2 })
    );
    kbBase.castShadow = true;
    kbGroup.add(kbBase);

    const kbLegends = [
      ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
      ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]"],
      ["A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "↵"],
      ["Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "⇧", "⌘"],
    ];
    const keyGeo = new THREE.BoxGeometry(0.115, 0.045, 0.115);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 12; c++) {
        const legend = kbLegends[r][c];
        const isAccent = (r === 2 && c === 11) || (r === 3 && c === 11);
        const bg = isAccent ? "#34784d" : "#e8dcc8";
        const kc = document.createElement("canvas");
        kc.width = 64;
        kc.height = 64;
        const kCtx = kc.getContext("2d")!;
        kCtx.fillStyle = bg;
        kCtx.fillRect(0, 0, 64, 64);
        kCtx.fillStyle = isAccent ? "#ffffff" : "#272c29";
        kCtx.font = "700 28px sans-serif";
        kCtx.textAlign = "center";
        kCtx.textBaseline = "middle";
        kCtx.fillText(legend, 32, 34);
        const kTex = new THREE.CanvasTexture(kc);
        kTex.colorSpace = THREE.SRGBColorSpace;

        const k = new THREE.Mesh(keyGeo, [
          new THREE.MeshStandardMaterial({ color: bg, roughness: 0.55 }),
          new THREE.MeshStandardMaterial({ color: bg, roughness: 0.55 }),
          new THREE.MeshStandardMaterial({ map: kTex, roughness: 0.45 }),
          new THREE.MeshStandardMaterial({ color: bg, roughness: 0.55 }),
          new THREE.MeshStandardMaterial({ color: bg, roughness: 0.55 }),
          new THREE.MeshStandardMaterial({ color: bg, roughness: 0.55 }),
        ]);
        k.position.set(-0.73 + c * 0.133, 0.058, -0.21 + r * 0.14);
        k.castShadow = true;
        kbGroup.add(k);
        this.keys.push(k);
      }
    }
    this.scene.add(kbGroup);

    // 4. Wall Contribution Heatmap (7x52)
    const tileGeo = new THREE.BoxGeometry(0.065, 0.065, 0.02);
    const tileMat = new THREE.MeshStandardMaterial({ roughness: 0.65 });
    this.heatmapMesh = new THREE.InstancedMesh(tileGeo, tileMat, 364);
    this.heatmapMesh.position.set(0, 2.2, -3.12);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const palette = ["#d6d3d1", "#9be9a8", "#40c463", "#30a14e", "#216e39"];
    for (let i = 0; i < 364; i++) {
      const col = Math.floor(i / 7);
      const row = i % 7;
      const lvl = data.dailyLevels[i] ?? 0;
      dummy.position.set((col - 25.5) * 0.08, (3 - row) * 0.08, 0);
      dummy.updateMatrix();
      this.heatmapMesh.setMatrixAt(i, dummy.matrix);
      color.set(palette[lvl] ?? palette[0]);
      this.heatmapMesh.setColorAt(i, color);
    }
    this.heatmapMesh.instanceMatrix.needsUpdate = true;
    if (this.heatmapMesh.instanceColor) this.heatmapMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.heatmapMesh);

    // 5. Programming Bookshelf (right side) with labeled language covers
    const bookColors = ["#3178c6", "#d97706", "#3776ab", "#b66d52", "#34784d"];
    for (let i = 0; i < 5; i++) {
      const lang = data.topLanguages[i];
      const coverTex = makeBookCoverTexture(
        lang?.name ?? `Lang ${i + 1}`,
        lang?.percentage ?? 0,
        bookColors[i % bookColors.length]
      );
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.95, 0.65),
        [
          new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.6 }),
          new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.6 }),
          new THREE.MeshStandardMaterial({ color: "#f4f1e8", roughness: 0.85 }),
          new THREE.MeshStandardMaterial({ color: "#f4f1e8", roughness: 0.85 }),
          new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.6 }),
          new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.6 }),
        ]
      );
      book.position.set(3.2 + i * 0.22, 0.48, -1.6);
      book.castShadow = true;
      this.scene.add(book);
    }

    // 6. Analog Clock + Coffee Mug
    const clockTex = makeClockFaceTexture();
    const clockFace = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.06, 32),
      [
        new THREE.MeshStandardMaterial({ color: "#b6b9b4", roughness: 0.25, metalness: 0.8 }),
        new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.35 }),
        new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.35 }),
      ]
    );
    clockFace.rotation.x = Math.PI / 2;
    clockFace.rotation.y = Math.PI / 2;
    clockFace.position.set(-5.0, 2.2, -3.14);
    clockFace.name = "clockFace";
    this.scene.add(clockFace);

    this.clockHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.28, 0.02),
      new THREE.MeshStandardMaterial({ color: "#272c29", roughness: 0.3 })
    );
    this.clockHand.position.set(-5.0, 2.2, -3.1);
    this.scene.add(this.clockHand);

    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.19, 0.42, 24),
      new THREE.MeshStandardMaterial({ color: "#f4f1e8", roughness: 0.3 })
    );
    mug.position.set(2.8, 0.21, 0.6);
    mug.castShadow = true;
    this.scene.add(mug);

    // Streak Desk Flip-Calendar (Scene 06)
    const calCanvas = document.createElement("canvas");
    calCanvas.width = 256;
    calCanvas.height = 300;
    const calCtx = calCanvas.getContext("2d")!;
    calCtx.fillStyle = "#f4f1e8";
    calCtx.fillRect(0, 0, 256, 300);
    calCtx.fillStyle = "#34784d";
    calCtx.fillRect(0, 0, 256, 68);
    calCtx.fillStyle = "#ffffff";
    calCtx.font = "700 26px monospace";
    calCtx.textAlign = "center";
    calCtx.fillText("STREAK", 128, 44);
    calCtx.fillStyle = "#272c29";
    calCtx.font = "700 88px sans-serif";
    calCtx.fillText(`${data.bestStreak}`, 128, 178);
    calCtx.font = "600 28px monospace";
    calCtx.fillStyle = "#5c5f58";
    calCtx.fillText("DAYS", 128, 232);
    const calTex = new THREE.CanvasTexture(calCanvas);
    calTex.colorSpace = THREE.SRGBColorSpace;

    const streakCal = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.65, 0.08),
      [
        new THREE.MeshStandardMaterial({ color: "#272c29", roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ color: "#272c29", roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ color: "#272c29", roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ color: "#272c29", roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ map: calTex, roughness: 0.4 }),
        new THREE.MeshStandardMaterial({ color: "#272c29", roughness: 0.5 }),
      ]
    );
    streakCal.position.set(3.45, 0.33, 0.5);
    streakCal.rotation.x = -0.18;
    streakCal.rotation.y = -0.2;
    streakCal.castShadow = true;
    streakCal.name = "streakCal";
    this.scene.add(streakCal);

    // 7. Project Archive Folder + Blueprint Sheet (Scene 05)
    const archiveGroup = new THREE.Group();
    archiveGroup.position.set(1.6, 0.02, -0.8);
    archiveGroup.name = "archiveGroup";
    const folder = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.03, 0.95),
      new THREE.MeshStandardMaterial({ color: "#d6be9c", roughness: 0.85 })
    );
    folder.castShadow = true;
    archiveGroup.add(folder);

    const bpCanvas = document.createElement("canvas");
    bpCanvas.width = 512;
    bpCanvas.height = 360;
    const bpCtx = bpCanvas.getContext("2d")!;
    bpCtx.fillStyle = "#4a6572";
    bpCtx.fillRect(0, 0, 512, 360);
    bpCtx.strokeStyle = "rgba(255,255,255,0.12)";
    bpCtx.lineWidth = 1;
    for (let x = 0; x < 512; x += 24) {
      bpCtx.beginPath();
      bpCtx.moveTo(x, 0);
      bpCtx.lineTo(x, 360);
      bpCtx.stroke();
    }
    for (let y = 0; y < 360; y += 24) {
      bpCtx.beginPath();
      bpCtx.moveTo(0, y);
      bpCtx.lineTo(512, y);
      bpCtx.stroke();
    }
    bpCtx.fillStyle = "#f4f1e8";
    bpCtx.font = "700 26px monospace";
    bpCtx.fillText("PROJECT ARCHIVE", 32, 56);
    bpCtx.font = "700 52px sans-serif";
    bpCtx.fillText(`${data.publicRepos} REPOS`, 32, 130);
    if (data.topRepo) {
      bpCtx.font = "600 24px monospace";
      bpCtx.fillStyle = "#ffd8a8";
      bpCtx.fillText(`TOP: ${data.topRepo.name}`, 32, 200, 448);
    }
    const bpTex = new THREE.CanvasTexture(bpCanvas);
    bpTex.colorSpace = THREE.SRGBColorSpace;

    const bp = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 0.015, 0.72),
      new THREE.MeshStandardMaterial({ map: bpTex, roughness: 0.75 })
    );
    bp.position.set(0.05, 0.025, 0.02);
    bp.rotation.y = 0.06;
    archiveGroup.add(bp);
    this.scene.add(archiveGroup);

    // 7b. Collaboration Cork Pinboard with Git-branching notes (Scene 07)
    const pinboardGroup = new THREE.Group();
    pinboardGroup.name = "pinboardGroup";
    const pinboard = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 1.1, 0.05),
      new THREE.MeshStandardMaterial({ color: "#b68d65", roughness: 0.9 })
    );
    pinboard.position.set(-2.2, 1.15, -3.12);
    pinboardGroup.add(pinboard);

    const noteItems = [
      { bg: "#f4f1e8", fg: "#272c29", title: "FOLLOWERS", val: data.followers.toLocaleString() },
      { bg: "#e8dcc8", fg: "#272c29", title: "PULL REQS", val: data.prsCount.toLocaleString() },
      { bg: "#34784d", fg: "#ffffff", title: "ISSUES", val: data.issuesCount.toLocaleString() },
      { bg: "#758b9e", fg: "#ffffff", title: "FORKS", val: data.totalForks.toLocaleString() },
    ];
    for (let i = 0; i < 4; i++) {
      const item = noteItems[i];
      const nc = document.createElement("canvas");
      nc.width = 256;
      nc.height = 192;
      const nCtx = nc.getContext("2d")!;
      nCtx.fillStyle = item.bg;
      nCtx.fillRect(0, 0, 256, 192);
      nCtx.fillStyle = item.fg;
      nCtx.font = "700 24px monospace";
      nCtx.fillText(item.title, 24, 56);
      nCtx.font = "700 64px sans-serif";
      nCtx.fillText(item.val, 24, 138);
      const nTex = new THREE.CanvasTexture(nc);
      nTex.colorSpace = THREE.SRGBColorSpace;

      const note = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.24, 0.02),
        new THREE.MeshStandardMaterial({ map: nTex, roughness: 0.8 })
      );
      note.position.set(-2.65 + (i % 2) * 0.75, 1.35 - Math.floor(i / 2) * 0.42, -3.08);
      note.rotation.z = ((i % 3) - 1) * 0.08;
      pinboardGroup.add(note);
    }
    this.scene.add(pinboardGroup);

    // 8. Finale Photo Collage (top-down on desk)
    this.collageGroup = new THREE.Group();
    for (let i = 0; i < 8; i++) {
      const photo = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.015, 0.85),
        new THREE.MeshStandardMaterial({ color: "#f4f1e8", roughness: 0.35 })
      );
      const col = i % 4;
      const row = Math.floor(i / 4);
      photo.position.set(-1.35 + col * 0.9, 0.02 + i * 0.002, -0.5 + row * 1.05);
      photo.rotation.y = ((i % 3) - 1) * 0.08;
      photo.castShadow = true;
      this.collageGroup.add(photo);
      this.photoMeshes.push(photo);
    }
    this.collageGroup.visible = false;
    this.scene.add(this.collageGroup);
  }

  public renderFrame(timeInSeconds: number, aspectRatio: YearbookAspectRatio): void {
    const dim = ASPECT_DIMENSIONS[aspectRatio];
    if (this.outputCanvas.width !== dim.width || this.outputCanvas.height !== dim.height) {
      this.outputCanvas.width = dim.width;
      this.outputCanvas.height = dim.height;
    }
    if (this.glCanvas.width !== dim.width || this.glCanvas.height !== dim.height) {
      this.renderer.setSize(dim.width, dim.height, false);
      this.camera.aspect = dim.width / dim.height;
      this.camera.updateProjectionMatrix();
    }

    // Scene index
    let sIdx = 0;
    for (let i = 0; i < SCENES.length; i++) {
      if (timeInSeconds >= SCENES[i].start) sIdx = i;
    }

    // Laptop lid opens 0.5s -> 2.5s
    const lidT = Math.min(1, Math.max(0, (timeInSeconds - 0.5) / 2.0));
    this.laptopLid.rotation.x = -Math.PI * 0.5 + lidT * (Math.PI * 0.55);

    // Mechanical keys typing animation in Scene 02
    this.keys.forEach((k, idx) => {
      const wave = Math.sin(timeInSeconds * 14 + idx * 1.7);
      k.position.y = sIdx === 1 && wave > 0.7 ? 0.035 : 0.06;
    });

    // Consistent warm studio lighting across all scenes
    this.sunLight.intensity = 1.9;
    this.deskLampLight.intensity = sIdx === 7 ? 0.6 : 0.2;

    // Clock hand rotates to peakHour
    this.clockHand.rotation.z = -((this.data.peakHour % 12) / 12) * Math.PI * 2;

    // Photo ejects from instant camera
    const ejectT = (timeInSeconds % 4) / 4;
    this.ejectedPhoto.position.z = 0.35 + Math.min(1, ejectT * 2) * 0.35;

    // Finale collage visibility & gentle settle animation
    this.collageGroup.visible = sIdx === 8;
    if (sIdx === 8) {
      const finaleT = Math.min(1, (timeInSeconds - 32) / 2.2);
      const ease = 1 - Math.pow(1 - finaleT, 3);
      const isPort = aspectRatio === "9:16" || aspectRatio === "4:5";
      this.photoMeshes.forEach((p, idx) => {
        const col = isPort ? idx % 2 : idx % 4;
        const row = isPort ? Math.floor(idx / 2) : Math.floor(idx / 4);
        const stagger = Math.min(1, Math.max(0, (ease * 1.4) - idx * 0.05));
        const baseX = isPort ? -0.46 + col * 0.92 : -1.35 + col * 0.9;
        const baseZ = isPort ? -1.18 + row * 0.92 : -0.25 + row * 1.05;
        p.position.set(
          baseX,
          0.02 + idx * 0.002 + (1 - stagger) * 0.35,
          baseZ + (1 - stagger) * 0.6
        );
      });
    }
    this.laptopLid.visible = sIdx !== 8;
    this.instantCam.visible = sIdx !== 8;
    const laptopBaseObj = this.scene.getObjectByName("laptopBase");
    if (laptopBaseObj) laptopBaseObj.visible = sIdx !== 8;
    const kbGroupObj = this.scene.getObjectByName("kbGroup");
    if (kbGroupObj) kbGroupObj.visible = sIdx !== 8;
    const archiveGroupObj = this.scene.getObjectByName("archiveGroup");
    if (archiveGroupObj) archiveGroupObj.visible = sIdx !== 8;
    const pinboardGroupObj = this.scene.getObjectByName("pinboardGroup");
    if (pinboardGroupObj) pinboardGroupObj.visible = sIdx === 6;
    const streakCalObj = this.scene.getObjectByName("streakCal");
    if (streakCalObj) streakCalObj.visible = sIdx === 5;
    const clockFaceObj = this.scene.getObjectByName("clockFace");
    if (clockFaceObj) clockFaceObj.visible = sIdx === 6 || sIdx === 7;
    this.clockHand.visible = sIdx === 6 || sIdx === 7;
    this.heatmapMesh.visible = sIdx !== 6 && sIdx !== 7;

    // Camera targets per scene (continuous journey)
    const isPortrait = aspectRatio === "9:16" || aspectRatio === "4:5";
    const distScale = isPortrait ? 1.35 : 1.0;

    const camTargets: [number, number, number, number, number, number][] = [
      [-0.8, 1.5, 3.0 * distScale, -0.8, 0.45, 0.0],  // 01: Instant camera + laptop
      [1.8, 0.85, 2.0 * distScale, 1.8, 0.08, 0.8],   // 02: Mechanical keyboard macro
      [0, 2.2, aspectRatio === "9:16" ? 9.2 : 2.7 * distScale, 0, 2.2, -3.1],        // 03: Wall contribution calendar
      [3.64, 0.75, 1.2 * distScale, 3.64, 0.5, -1.6], // 04: Programming bookshelf
      [1.6, aspectRatio === "9:16" ? 3.8 : 2.1 * distScale, -0.45, 1.6, 0.05, -0.8], // 05: Project archive overhead
      [aspectRatio === "9:16" ? 3.25 : 2.8, aspectRatio === "9:16" ? 1.5 : 1.3 * distScale, aspectRatio === "9:16" ? 2.8 : 2.1, aspectRatio === "9:16" ? 3.25 : 2.8, 0.28, 0.55],    // 06: Time-lapse mug & streak calendar
      [-2.2, 1.15, aspectRatio === "9:16" ? 1.6 : -0.9 * distScale, -2.2, 1.15, -3.1], // 07: Collaboration pinboard
      [-5.0, 2.2, aspectRatio === "9:16" ? 0.6 : -1.3 * distScale, -5.0, 2.2, -3.1], // 08: After hours clock
      [0, aspectRatio === "9:16" ? 7.0 : 4.2 * distScale, 0.6, 0, 0, 0],             // 09: Top-down collage finale
    ];

    const curr = camTargets[sIdx];
    const next = camTargets[Math.min(camTargets.length - 1, sIdx + 1)];
    const sceneLocal = (timeInSeconds - SCENES[sIdx].start) / (SCENES[sIdx].end - SCENES[sIdx].start);
    const blend = sIdx === 7 ? 0 : Math.max(0, (sceneLocal - 0.75) / 0.25);
    const smooth = blend * blend * (3 - 2 * blend);

    this.camera.position.set(
      THREE.MathUtils.lerp(curr[0], next[0], smooth),
      THREE.MathUtils.lerp(curr[1], next[1], smooth),
      THREE.MathUtils.lerp(curr[2], next[2], smooth)
    );
    this.camera.lookAt(
      THREE.MathUtils.lerp(curr[3], next[3], smooth),
      THREE.MathUtils.lerp(curr[4], next[4], smooth),
      THREE.MathUtils.lerp(curr[5], next[5], smooth)
    );

    // Ensure all 8 Polaroid textures are captured even when seeking directly to Scene 09
    if (sIdx === 8 && this.capturedPhotos.some((c) => !c)) {
      for (let i = 0; i < 8; i++) {
        if (!this.capturedPhotos[i]) {
          this.renderFrame(SCENES[i].start + 1.0, aspectRatio);
        }
      }
      // Re-apply Scene 09 state after capturing
      this.renderFrame(timeInSeconds, aspectRatio);
      return;
    }

    this.renderer.render(this.scene, this.camera);

    // Capture real 3D scene frames into the 8 finale photographs
    if (sIdx < 8 && !this.capturedPhotos[sIdx]) {
      const snap = document.createElement("canvas");
      snap.width = 256;
      snap.height = 256;
      const sCtx = snap.getContext("2d")!;
      sCtx.fillStyle = "#f4f1e8";
      sCtx.fillRect(0, 0, 256, 256);
      sCtx.drawImage(this.glCanvas, 16, 16, 224, 180);
      const captions = [
        `@${this.data.username}`,
        `${this.data.commitsCount.toLocaleString()} commits`,
        `${this.data.totalContributions.toLocaleString()} contribs`,
        `${this.data.topLanguages[0]?.name ?? "Code"} ${this.data.topLanguages[0]?.percentage ?? 0}%`,
        `${this.data.publicRepos.toLocaleString()} repos`,
        `${this.data.bestStreak}d streak`,
        `${(this.data.prsCount > 0 ? this.data.prsCount : this.data.followers).toLocaleString()} ${this.data.prsCount > 0 ? "PRs" : "followers"}`,
        `${this.data.peakHourLabel || "10 PM"} peak`,
      ];
      sCtx.fillStyle = "#272c29";
      sCtx.font = "700 22px monospace";
      sCtx.textAlign = "center";
      sCtx.fillText(captions[sIdx] ?? "", 128, 232, 224);
      const tex = new THREE.CanvasTexture(snap);
      tex.colorSpace = THREE.SRGBColorSpace;
      const mesh = this.photoMeshes[sIdx];
      if (mesh) {
        mesh.material = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 });
      }
      this.capturedPhotos[sIdx] = true;
    }

    // Composite 3D WebGL scene + high-res typography layer onto outputCanvas
    const ctx = this.outputCtx;
    ctx.clearRect(0, 0, dim.width, dim.height);
    ctx.drawImage(this.glCanvas, 0, 0, dim.width, dim.height);
    this.drawTypographyOverlay(ctx, sIdx, dim.width, dim.height, aspectRatio);
  }

  private drawTypographyOverlay(
    ctx: CanvasRenderingContext2D,
    sIdx: number,
    w: number,
    h: number,
    aspectRatio: YearbookAspectRatio
  ): void {
    const unit = Math.min(w, h);
    const pad = Math.round(w * 0.06);
    const isPortrait = aspectRatio === "9:16" || aspectRatio === "4:5";

    const sceneStats: { tag: string; big: string; label: string; sub: string }[] = [
      {
        tag: SCENES[0].tag,
        big: `@${this.data.username}`,
        label: `${this.data.rangeLabel} · ${this.data.yearsOnGitHub} yrs on GitHub`,
        sub: "Every year has a story. Here's yours.",
      },
      {
        tag: SCENES[1].tag,
        big: this.data.commitsCount.toLocaleString(),
        label: "Commits made",
        sub: "One change at a time.",
      },
      {
        tag: SCENES[2].tag,
        big: this.data.totalContributions.toLocaleString(),
        label: "Total contributions",
        sub: `${this.data.activeDays} active days · ${this.data.busiestMonth}`,
      },
      {
        tag: SCENES[3].tag,
        big: this.data.topLanguages[0]?.name ?? "Code",
        label: `${this.data.topLanguages[0]?.percentage ?? 0}% primary language`,
        sub: this.data.topLanguages.slice(1, 4).map((l) => `${l.name} ${l.percentage}%`).join(" · "),
      },
      {
        tag: SCENES[4].tag,
        big: this.data.publicRepos.toLocaleString(),
        label: "Public repositories",
        sub: `${this.data.totalStars.toLocaleString()} stars · ${this.data.totalForks.toLocaleString()} forks`,
      },
      {
        tag: SCENES[5].tag,
        big: `${this.data.bestStreak}d`,
        label: "Longest unbroken streak",
        sub: `Busiest month: ${this.data.busiestMonth}`,
      },
      {
        tag: SCENES[6].tag,
        big: (this.data.prsCount > 0 ? this.data.prsCount : this.data.followers).toLocaleString(),
        label: this.data.prsCount > 0 ? "Pull requests" : "GitHub followers",
        sub: `${this.data.issuesCount.toLocaleString()} issues · ${this.data.totalForks.toLocaleString()} forks`,
      },
      {
        tag: SCENES[7].tag,
        big: this.data.peakHourLabel || "10 PM",
        label: "Peak coding hour",
        sub: `${this.data.busiestWeekday} · ${this.data.lateNightPct}% late-night`,
      },
      {
        tag: SCENES[8].tag,
        big: this.data.rangeLabel,
        label: `@${this.data.username}`,
        sub: "A thousand little moments. One incredible journey.",
      },
    ];

    const info = sceneStats[sIdx] ?? sceneStats[0];
    const maxTextW = w - pad * 2;
    const isBottom = sIdx === 0 || sIdx === 1 || sIdx === 5;
    const isCentered = sIdx === 0 || sIdx === 8;

    // Subtle gradient scrim for crisp legibility without cards/pills
    const grad = isBottom
      ? ctx.createLinearGradient(0, h * 0.58, 0, h)
      : ctx.createLinearGradient(0, 0, 0, h * 0.42);
    grad.addColorStop(isBottom ? 0 : 0, isBottom ? "rgba(13, 17, 23, 0)" : "rgba(13, 17, 23, 0.72)");
    grad.addColorStop(1, isBottom ? "rgba(13, 17, 23, 0.78)" : "rgba(13, 17, 23, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, isBottom ? h * 0.58 : 0, w, h * 0.42);

    ctx.textAlign = isCentered ? "center" : "left";
    const textX = isCentered ? w / 2 : pad;
    const targetBig = Math.round(unit * (sIdx === 8 ? 0.08 : isPortrait ? 0.12 : 0.105));
    const bigSize = fitFontSize(ctx, info.big, maxTextW, targetBig, "700", "sans-serif");

    const startY = isBottom
      ? h - (isPortrait ? pad * 2.8 : pad * 1.8) - bigSize * 0.95 - unit * 0.12
      : sIdx === 8
        ? pad * 0.55
        : isPortrait
          ? pad * 1.45
          : pad * 1.05;
    ctx.fillStyle = "#f4f1e8";
    ctx.font = `700 ${bigSize}px sans-serif`;
    ctx.fillText(info.big, textX, startY + bigSize * 0.95);

    const labelSize = fitFontSize(ctx, info.label, maxTextW, Math.round(unit * 0.042), "600", "sans-serif");
    ctx.fillStyle = "#e8dcc8";
    ctx.font = `600 ${labelSize}px sans-serif`;
    ctx.fillText(info.label, textX, startY + bigSize * 0.95 + unit * 0.055);

    if (info.sub) {
      const subSize = fitFontSize(ctx, info.sub, maxTextW, Math.round(unit * 0.026), "500", "monospace");
      ctx.fillStyle = "rgba(232, 220, 200, 0.82)";
      ctx.font = `500 ${subSize}px monospace`;
      ctx.fillText(info.sub, textX, startY + bigSize * 0.95 + unit * 0.1);
    }
    ctx.textAlign = "left";
  }

  public dispose(): void {
    this.heatmapMesh.geometry.dispose();
    this.renderer.dispose();
  }
}
