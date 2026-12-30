import * as THREE from "three";
import type { YearbookAspectRatio, YearbookData } from "@/types/yearbook";
import { ASPECT_DIMENSIONS, YEARBOOK_CHAPTERS } from "../config";
import { applyPageCurl, createDeformablePageGeometry } from "./pageCurl";

function makeCoverTexture(data: YearbookData): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1400;
  const ctx = canvas.getContext("2d")!;

  // Dark forest-green linen base
  ctx.fillStyle = "#163022";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle woven linen texture
  ctx.strokeStyle = "rgba(255,255,255,0.03)";
  ctx.lineWidth = 1;
  for (let y = 0; y < canvas.height; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Embossed gold foil border
  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 6;
  ctx.strokeRect(64, 64, canvas.width - 128, canvas.height - 128);
  ctx.lineWidth = 2;
  ctx.strokeRect(82, 82, canvas.width - 164, canvas.height - 164);

  // Gold foil typography
  ctx.fillStyle = "#e6c767";
  ctx.textAlign = "center";
  ctx.font = "600 32px monospace";
  ctx.fillText("THE DEVELOPER'S EDITION", canvas.width / 2, 230);

  ctx.font = "700 88px Georgia, serif";
  ctx.fillText("A Year in Code", canvas.width / 2, 540);

  ctx.font = "700 112px Georgia, serif";
  ctx.fillText(data.rangeLabel, canvas.width / 2, 700);

  ctx.font = "600 42px monospace";
  ctx.fillText(`@${data.username}`, canvas.width / 2, 920);

  ctx.font = "600 28px monospace";
  ctx.fillText("GITHUB WRAPPED", canvas.width / 2, 1240);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSpreadTexture(
  side: "left" | "right",
  chapterId: number,
  data: YearbookData
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1200;
  const ctx = canvas.getContext("2d")!;

  // Warm ivory paper
  ctx.fillStyle = "#f5f0e4";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle inner margin line
  ctx.strokeStyle = "rgba(120, 105, 85, 0.16)";
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

  const ch = YEARBOOK_CHAPTERS[chapterId] ?? YEARBOOK_CHAPTERS[1];
  ctx.fillStyle = "#6b5e4c";
  ctx.font = "600 24px monospace";
  ctx.fillText(`${ch.subtitle.toUpperCase()} · ${ch.title.toUpperCase()}`, 80, 108);

  ctx.fillStyle = "#1f2328";
  ctx.font = "700 54px Georgia, serif";

  if (side === "left") {
    const leftHeadings = [
      "A Year in Code",
      data.name || data.username,
      "Every day leaves a mark.",
      "Things you built.",
      "The languages you speak.",
      "The art of consistency.",
      "Better together.",
      "Behind the screen.",
      "A year of ideas.",
    ];
    ctx.fillText(leftHeadings[chapterId] ?? ch.title, 80, 210);

    ctx.fillStyle = "#4b5563";
    ctx.font = "500 30px monospace";
    const leftDetails = [
      `@${data.username}`,
      `@${data.username} · ${data.yearsOnGitHub}y on GitHub`,
      `${data.totalContributions.toLocaleString()} total contributions`,
      `${data.publicRepos.toLocaleString()} public repositories`,
      `Primary: ${data.topLanguages[0]?.name ?? "Mixed"} (${data.topLanguages[0]?.percentage ?? 0}%)`,
      `${data.bestStreak} days longest streak`,
      `${data.prsCount} pull requests · ${data.issuesCount} issues`,
      `Peak hour: ${data.peakHourLabel} (${data.busiestWeekday})`,
      "A year of building. A year in code.",
    ];
    ctx.fillText(leftDetails[chapterId] ?? "", 80, 280);
  } else {
    const rightStats = [
      `${data.rangeLabel}`,
      `${data.activeDays} active days · ${data.followers.toLocaleString()} followers`,
      `${data.commitsCount.toLocaleString()} recent commits`,
      `${data.totalStars.toLocaleString()} stars · ${data.totalForks.toLocaleString()} forks`,
      data.topLanguages.slice(0, 4).map((l) => `${l.name} ${l.percentage}%`).join("  ·  "),
      `Busiest month: ${data.busiestMonth}`,
      `${data.followers.toLocaleString()} followers`,
      `Late-night activity: ${data.lateNightPct}%`,
      `@${data.username} · GitHub Wrapped ${data.rangeLabel}`,
    ];
    ctx.fillStyle = "#163022";
    ctx.font = "700 36px monospace";
    ctx.fillText(rightStats[chapterId] ?? "", 80, 210);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class YearbookEngine {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private bookGroup: THREE.Group;
  private coverPivot: THREE.Group;
  private turningPageMesh: THREE.Mesh;
  private turningPageGeo: THREE.PlaneGeometry;
  private turningPageBase: Float32Array;
  private leftPageMat: THREE.MeshStandardMaterial;
  private rightPageMat: THREE.MeshStandardMaterial;
  private contribMesh: THREE.InstancedMesh;
  private popupsGroup: THREE.Group;
  private clockHand: THREE.Mesh;
  private starMesh: THREE.Mesh;
  private data: YearbookData;
  private lastChapter = -1;

  constructor(canvas: HTMLCanvasElement, data: YearbookData) {
    this.data = data;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#14110f");

    this.camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 100);
    this.camera.position.set(0, 6.2, 5.2);
    this.camera.lookAt(0, 0, 0);

    // Lighting: soft natural window key + warm ambient + rim
    const hemi = new THREE.HemisphereLight("#fff7ed", "#292524", 0.75);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight("#fffbeb", 1.8);
    key.position.set(-4, 7, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight("#e0f2fe", 0.5);
    fill.position.set(5, 4, -2);
    this.scene.add(fill);

    // Dark walnut wooden desk
    const desk = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 16),
      new THREE.MeshStandardMaterial({ color: "#2b1d14", roughness: 0.48, metalness: 0.02 })
    );
    desk.rotation.x = -Math.PI / 2;
    desk.position.y = -0.22;
    desk.receiveShadow = true;
    this.scene.add(desk);

    // Book root
    this.bookGroup = new THREE.Group();
    this.scene.add(this.bookGroup);

    const pageW = 2.4;
    const pageH = 3.2;

    // Back cover
    const backCover = new THREE.Mesh(
      new THREE.BoxGeometry(pageW + 0.16, 0.08, pageH + 0.16),
      new THREE.MeshStandardMaterial({ color: "#163022", roughness: 0.85, metalness: 0 })
    );
    backCover.position.set(pageW / 2 + 0.04, -0.14, 0);
    backCover.castShadow = true;
    backCover.receiveShadow = true;
    this.bookGroup.add(backCover);

    // Page block (right side)
    this.rightPageMat = new THREE.MeshStandardMaterial({
      map: makeSpreadTexture("right", 1, data),
      roughness: 0.9,
      metalness: 0,
    });
    const rightBlock = new THREE.Mesh(
      new THREE.BoxGeometry(pageW, 0.16, pageH),
      this.rightPageMat
    );
    rightBlock.position.set(pageW / 2, -0.02, 0);
    rightBlock.castShadow = true;
    rightBlock.receiveShadow = true;
    this.bookGroup.add(rightBlock);

    // Left page base (revealed when cover opens)
    this.leftPageMat = new THREE.MeshStandardMaterial({
      map: makeSpreadTexture("left", 1, data),
      roughness: 0.9,
      metalness: 0,
    });
    const leftBlock = new THREE.Mesh(
      new THREE.BoxGeometry(pageW, 0.14, pageH),
      this.leftPageMat
    );
    leftBlock.position.set(-pageW / 2, -0.03, 0);
    leftBlock.castShadow = true;
    leftBlock.receiveShadow = true;
    this.bookGroup.add(leftBlock);

    // Satin ribbon bookmark
    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.01, 0.9),
      new THREE.MeshStandardMaterial({ color: "#1e5631", roughness: 0.4, metalness: 0.05 })
    );
    ribbon.position.set(0.25, -0.08, pageH / 2 + 0.35);
    this.bookGroup.add(ribbon);

    // Front cover with hinge at x = 0
    this.coverPivot = new THREE.Group();
    this.coverPivot.position.set(0, 0.08, 0);
    this.bookGroup.add(this.coverPivot);

    const coverTex = makeCoverTexture(data);
    const frontCover = new THREE.Mesh(
      new THREE.BoxGeometry(pageW + 0.16, 0.08, pageH + 0.16),
      [
        new THREE.MeshStandardMaterial({ color: "#163022", roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ color: "#163022", roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.72, metalness: 0.15 }),
        new THREE.MeshStandardMaterial({ color: "#f5f0e4", roughness: 0.9 }),
        new THREE.MeshStandardMaterial({ color: "#163022", roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ color: "#163022", roughness: 0.85 }),
      ]
    );
    frontCover.position.set(pageW / 2 + 0.04, 0, 0);
    frontCover.castShadow = true;
    this.coverPivot.add(frontCover);

    // Deformable 48x24 turning page
    const { geometry, basePositions } = createDeformablePageGeometry(pageW, pageH);
    this.turningPageGeo = geometry;
    this.turningPageBase = basePositions;
    this.turningPageMesh = new THREE.Mesh(
      this.turningPageGeo,
      new THREE.MeshStandardMaterial({
        color: "#f5f0e4",
        roughness: 0.9,
        side: THREE.DoubleSide,
      })
    );
    this.turningPageMesh.position.set(0, 0.065, 0);
    this.turningPageMesh.visible = false;
    this.turningPageMesh.castShadow = true;
    this.bookGroup.add(this.turningPageMesh);

    // Pop-up structures group on right page
    this.popupsGroup = new THREE.Group();
    this.popupsGroup.position.set(pageW / 2, 0.065, 0.25);
    this.bookGroup.add(this.popupsGroup);

    // InstancedMesh 7x52 contribution calendar
    const tileGeo = new THREE.BoxGeometry(0.032, 1, 0.032);
    const tileMat = new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0.05 });
    this.contribMesh = new THREE.InstancedMesh(tileGeo, tileMat, 364);
    this.contribMesh.castShadow = true;
    this.popupsGroup.add(this.contribMesh);

    // Miniature clock hand & gold star for later chapters
    this.clockHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.02, 0.35),
      new THREE.MeshStandardMaterial({ color: "#d4af37", roughness: 0.3, metalness: 0.85 })
    );
    this.clockHand.visible = false;
    this.popupsGroup.add(this.clockHand);

    this.starMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({ color: "#d4af37", roughness: 0.28, metalness: 1 })
    );
    this.starMesh.position.set(0, 0.35, 0);
    this.starMesh.visible = false;
    this.popupsGroup.add(this.starMesh);
  }

  public renderFrame(timeInSeconds: number, aspectRatio: YearbookAspectRatio): void {
    const dim = ASPECT_DIMENSIONS[aspectRatio];
    const canvas = this.renderer.domElement;
    if (canvas.width !== dim.width || canvas.height !== dim.height) {
      this.renderer.setSize(dim.width, dim.height, false);
      this.camera.aspect = dim.width / dim.height;
      this.camera.updateProjectionMatrix();
    }

    // Determine active chapter
    let chapterIdx = 0;
    for (let i = 0; i < YEARBOOK_CHAPTERS.length; i++) {
      if (timeInSeconds >= YEARBOOK_CHAPTERS[i].startSec) {
        chapterIdx = i;
      }
    }

    if (chapterIdx !== this.lastChapter && chapterIdx >= 1) {
      this.leftPageMat.map?.dispose();
      this.rightPageMat.map?.dispose();
      this.leftPageMat.map = makeSpreadTexture("left", chapterIdx, this.data);
      this.rightPageMat.map = makeSpreadTexture("right", chapterIdx, this.data);
      this.leftPageMat.needsUpdate = true;
      this.rightPageMat.needsUpdate = true;
      this.lastChapter = chapterIdx;
    }

    // Cover hinge: 0-4s closed -> open; 37-40s closes
    let coverAngle = 0;
    if (timeInSeconds < 2.2) {
      coverAngle = 0;
    } else if (timeInSeconds < 4.0) {
      const t = (timeInSeconds - 2.2) / 1.8;
      coverAngle = Math.PI * (1 - Math.pow(1 - t, 3));
    } else if (timeInSeconds > 37.5) {
      const t = Math.min(1, (timeInSeconds - 37.5) / 2.2);
      coverAngle = Math.PI * (1 - t * t);
    } else {
      coverAngle = Math.PI;
    }
    this.coverPivot.rotation.z = coverAngle;

    // Center book smoothly as it opens
    const openFactor = coverAngle / Math.PI;
    this.bookGroup.position.x = -1.2 * (1 - openFactor);

    // Page turn animation for 0.75s at each chapter boundary (chapters 2..8)
    const ch = YEARBOOK_CHAPTERS[chapterIdx];
    const inTurn = chapterIdx >= 2 && timeInSeconds - ch.startSec < 0.75;
    if (inTurn) {
      this.turningPageMesh.visible = true;
      const p = (timeInSeconds - ch.startSec) / 0.75;
      applyPageCurl(this.turningPageGeo, this.turningPageBase, p, 2.4);
    } else {
      this.turningPageMesh.visible = false;
    }

    // Update pop-ups per chapter
    const unfold = Math.min(1, Math.max(0, (timeInSeconds - ch.startSec - 0.3) / 0.6));
    this.contribMesh.visible = chapterIdx === 2;
    this.clockHand.visible = chapterIdx === 7;
    this.starMesh.visible = chapterIdx === 8 && timeInSeconds < 37.5;

    if (chapterIdx === 2) {
      const dummy = new THREE.Object3D();
      const color = new THREE.Color();
      const palette = ["#e5e0d5", "#9be9a8", "#40c463", "#30a14e", "#216e39"];
      for (let i = 0; i < 364; i++) {
        const col = Math.floor(i / 7);
        const row = i % 7;
        const lvl = this.data.dailyLevels[i] ?? 0;
        const h = (0.02 + lvl * 0.045) * unfold;
        dummy.position.set((col - 25.5) * 0.038, h / 2, (row - 3) * 0.042);
        dummy.scale.set(1, Math.max(0.01, h), 1);
        dummy.updateMatrix();
        this.contribMesh.setMatrixAt(i, dummy.matrix);
        color.set(palette[lvl] ?? palette[0]);
        this.contribMesh.setColorAt(i, color);
      }
      this.contribMesh.instanceMatrix.needsUpdate = true;
      if (this.contribMesh.instanceColor) this.contribMesh.instanceColor.needsUpdate = true;
    }

    if (chapterIdx === 7) {
      const targetAngle = ((this.data.peakHour % 12) / 12) * Math.PI * 2;
      this.clockHand.rotation.y = -targetAngle * unfold;
      this.clockHand.position.set(0, 0.08, 0);
    }

    if (chapterIdx === 8) {
      this.starMesh.rotation.y = timeInSeconds * 0.8;
      this.starMesh.scale.setScalar(unfold);
    }

    // Camera framing per aspect ratio
    const isPortrait = aspectRatio === "9:16" || aspectRatio === "4:5";
    const baseDist = isPortrait ? 8.2 : 5.4;
    const camY = isPortrait ? 7.6 : 5.2;
    this.camera.position.set(
      Math.sin(timeInSeconds * 0.08) * 0.35,
      camY,
      baseDist
    );
    this.camera.lookAt(0, 0, 0);

    this.renderer.render(this.scene, this.camera);
  }

  public dispose(): void {
    this.turningPageGeo.dispose();
    this.leftPageMat.map?.dispose();
    this.rightPageMat.map?.dispose();
    this.renderer.dispose();
  }
}
