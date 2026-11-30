"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { cn } from "@/lib/cn";

/*
 * The guest pages' backdrop: prints from a shoot hanging in the dark, a strip
 * of film curling through them, dust in the safelight. The camera and the
 * light lean toward the pointer, so nearer prints slide further (parallax).
 * Everything is drawn in code; there are no image assets.
 */

type Painter = (c: CanvasRenderingContext2D, w: number, h: number, rand: () => number) => void;

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function vertical(c: CanvasRenderingContext2D, h: number, stops: [number, string][]) {
  const g = c.createLinearGradient(0, 0, 0, h);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  return g;
}

function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

function ridge(c: CanvasRenderingContext2D, w: number, h: number, base: number, amp: number, color: string, rand: () => number) {
  const f1 = 1 + rand() * 3;
  const f2 = 4 + rand() * 6;
  const p1 = rand() * 6;
  c.beginPath();
  c.moveTo(0, h);
  for (let x = 0; x <= w; x += 4) {
    const t = x / w;
    c.lineTo(x, h * (base - amp * (Math.sin(t * f1 * Math.PI + p1) * 0.7 + Math.sin(t * f2 * Math.PI) * 0.3)));
  }
  c.lineTo(w, h);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

const sunset: Painter = (c, w, h, rand) => {
  c.fillStyle = vertical(c, h, [[0, "#2b1a3a"], [0.42, "#b9504a"], [0.6, "#f0a35a"], [1, "#2a1517"]]);
  c.fillRect(0, 0, w, h);
  glow(c, w * 0.58, h * 0.6, h * 0.45, "rgba(255,210,150,0.85)");
  c.fillStyle = "#ffe6b8";
  c.beginPath();
  c.arc(w * 0.58, h * 0.6, h * 0.07, 0, Math.PI * 2);
  c.fill();
  ridge(c, w, h, 0.68, 0.08, "#4a2330", rand);
  ridge(c, w, h, 0.8, 0.07, "#1a0d14", rand);
};

const portrait: Painter = (c, w, h) => {
  const bg = c.createRadialGradient(w * 0.3, h * 0.3, 0, w * 0.5, h * 0.5, w);
  bg.addColorStop(0, "#6a4d3a");
  bg.addColorStop(1, "#150e0a");
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);
  const lit = (x0: number, x1: number, from: string, to: string) => {
    const g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, from);
    g.addColorStop(1, to);
    return g;
  };
  // Shoulders, neck, then hair behind the face: window light from the left.
  c.fillStyle = lit(w * 0.1, w * 0.9, "#8c5a3f", "#1c120d");
  c.beginPath();
  c.ellipse(w * 0.5, h * 1.04, w * 0.46, h * 0.3, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = lit(w * 0.42, w * 0.6, "#d9a47c", "#4a2c1d");
  c.fillRect(w * 0.44, h * 0.5, w * 0.12, h * 0.26);
  c.fillStyle = "#2a1a12";
  c.beginPath();
  c.ellipse(w * 0.5, h * 0.4, w * 0.205, h * 0.21, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = lit(w * 0.34, w * 0.66, "#f3cfa9", "#5a3524");
  c.beginPath();
  c.ellipse(w * 0.505, h * 0.44, w * 0.15, h * 0.17, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#2a1a12";
  c.beginPath();
  c.ellipse(w * 0.5, h * 0.31, w * 0.19, h * 0.085, -0.15, 0, Math.PI * 2);
  c.fill();
  glow(c, w * 0.15, h * 0.3, w * 0.55, "rgba(255,225,190,0.22)");
};

const sea: Painter = (c, w, h) => {
  c.fillStyle = vertical(c, h, [[0, "#8fb3c7"], [0.55, "#dfe7e6"], [0.56, "#3e6b78"], [1, "#132a33"]]);
  c.fillRect(0, 0, w, h);
  glow(c, w * 0.7, h * 0.5, h * 0.3, "rgba(255,255,240,0.7)");
  c.fillStyle = "rgba(255,255,255,0.35)";
  for (let i = 0; i < 14; i++) c.fillRect(w * 0.62 + Math.sin(i * 7) * w * 0.06, h * (0.58 + i * 0.028), w * (0.16 - i * 0.008), 2);
  c.fillStyle = "#16242b";
  c.beginPath();
  c.moveTo(w * 0.25, h * 0.55);
  c.lineTo(w * 0.29, h * 0.4);
  c.lineTo(w * 0.31, h * 0.55);
  c.fill();
};

const mountains: Painter = (c, w, h, rand) => {
  c.fillStyle = vertical(c, h, [[0, "#c9d4dc"], [1, "#eef0ec"]]);
  c.fillRect(0, 0, w, h);
  ["#aab8c6", "#7f93a6", "#4f6479", "#24344a"].forEach((color, i) => ridge(c, w, h, 0.5 + i * 0.13, 0.14 - i * 0.02, color, rand));
};

const city: Painter = (c, w, h, rand) => {
  c.fillStyle = vertical(c, h, [[0, "#0b1226"], [1, "#1b1530"]]);
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = "lighter";
  const colors = ["255,170,80", "255,120,150", "120,200,255", "255,220,140"];
  for (let i = 0; i < 38; i++) {
    const r = 8 + rand() * w * 0.09;
    glow(c, rand() * w, h * 0.25 + rand() * h * 0.7, r, `rgba(${colors[i % colors.length]},${0.25 + rand() * 0.45})`);
  }
  c.globalCompositeOperation = "source-over";
};

const forest: Painter = (c, w, h, rand) => {
  c.fillStyle = vertical(c, h, [[0, "#c7d3a1"], [0.5, "#4f6b3a"], [1, "#16200f"]]);
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = "lighter";
  c.fillStyle = "rgba(255,248,210,0.12)";
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    const x = w * (0.2 + i * 0.12);
    c.moveTo(x, 0);
    c.lineTo(x + w * 0.08, 0);
    c.lineTo(x + w * 0.4, h);
    c.lineTo(x + w * 0.22, h);
    c.fill();
  }
  c.globalCompositeOperation = "source-over";
  for (let i = 0; i < 9; i++) {
    const x = rand() * w;
    const tw = 6 + rand() * w * 0.05;
    c.fillStyle = `rgba(20,24,14,${0.6 + rand() * 0.4})`;
    c.fillRect(x, 0, tw, h);
  }
};

const facade: Painter = (c, w, h) => {
  c.fillStyle = vertical(c, h, [[0, "#e6e6e3"], [1, "#b9b9b5"]]);
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#2b2b2a";
  c.beginPath();
  c.moveTo(w * 0.15, h);
  c.lineTo(w * 0.15, h * 0.22);
  c.lineTo(w * 0.85, h * 0.08);
  c.lineTo(w * 0.85, h);
  c.fill();
  c.fillStyle = "#d8d8d4";
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 6; col++) {
      const x = w * (0.2 + col * 0.105);
      const y = h * (0.28 + row * 0.08) - (x - w * 0.15) * 0.18;
      c.fillRect(x, y, w * 0.06, h * 0.045);
    }
  }
};

const dunes: Painter = (c, w, h, rand) => {
  c.fillStyle = vertical(c, h, [[0, "#f3d9b1"], [0.45, "#e9b27a"], [1, "#7a4523"]]);
  c.fillRect(0, 0, w, h);
  ridge(c, w, h, 0.55, 0.1, "#d38b52", rand);
  ridge(c, w, h, 0.7, 0.12, "#a9602f", rand);
  ridge(c, w, h, 0.86, 0.08, "#6b3519", rand);
};

function grain(c: CanvasRenderingContext2D, w: number, h: number, rand: () => number, amount = 18) {
  const data = c.getImageData(0, 0, w, h);
  for (let i = 0; i < data.data.length; i += 4) {
    const n = (rand() - 0.5) * amount;
    data.data[i] += n;
    data.data[i + 1] += n;
    data.data[i + 2] += n;
  }
  c.putImageData(data, 0, 0);
}

function canvas(w: number, h: number) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return [el, el.getContext("2d")!] as const;
}

/** The studio's own shots (public/auth/, resized for the web) for the three film frames. */
const FILM_PHOTOS = ["/auth/padel.jpg", "/auth/dj.jpg", "/auth/fashion.jpg"];

function loadImage(src: string) {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  return img.decode().then(() => img);
}

/** Draw an image to fill w×h, cropping the overflow from the centre. */
function cover(c: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  c.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
}

/**
 * A print: the photo on white paper, polaroids with a wider bottom and a
 * pencilled frame number. With a real photo coming, the paper shows a dark
 * tone until it arrives; the painted stand-in is the fallback if it fails.
 */
function printTexture(paint: Painter, ratio: number, seed: number, polaroid: boolean, caption: string, awaitingPhoto: boolean) {
  const width = 768;
  const border = 27;
  const bottom = polaroid ? 129 : border;
  const photoW = width - border * 2;
  const photoH = Math.round(photoW / ratio);
  const [el, c] = canvas(width, photoH + border + bottom);

  c.fillStyle = "#f6f3ec";
  c.fillRect(0, 0, el.width, el.height);
  if (polaroid) {
    c.fillStyle = "#6f675c";
    c.font = "500 33px ui-monospace, monospace";
    c.fillText(caption, border + 9, photoH + border + 78);
  }

  const texture = new THREE.CanvasTexture(el);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const usePainted = () => {
    const rand = seeded(seed);
    const [photo, p] = canvas(photoW, photoH);
    paint(p, photoW, photoH, rand);
    grain(p, photoW, photoH, rand);
    c.drawImage(photo, border, border);
    texture.needsUpdate = true;
  };
  const usePhoto = (img: HTMLImageElement) => {
    cover(c, img, border, border, photoW, photoH);
    texture.needsUpdate = true;
  };
  if (awaitingPhoto) {
    c.fillStyle = "#2a2622";
    c.fillRect(border, border, photoW, photoH);
  } else {
    usePainted();
  }
  return { texture, aspect: el.width / el.height, usePhoto, usePainted };
}

/** One repeating tile of 35mm film: sprocket holes cut out, three frames, amber edge marks. */
function filmTexture() {
  const [el, c] = canvas(1024, 168);
  c.fillStyle = "#181512";
  c.fillRect(0, 0, el.width, el.height);
  for (let x = 6; x < el.width; x += 32) {
    c.clearRect(x, 10, 18, 16);
    c.clearRect(x, 142, 18, 16);
  }
  const painters = [sunset, sea, portrait];
  painters.forEach((paint, i) => {
    const [photo, p] = canvas(300, 96);
    paint(p, 300, 96, seeded(40 + i));
    c.drawImage(photo, 22 + i * 340, 36);
  });
  c.fillStyle = "rgba(214,168,96,0.8)";
  c.font = "600 12px ui-monospace, monospace";
  ["24A", "25A", "26A"].forEach((label, i) => c.fillText(`${label} ▸`, 26 + i * 340, 31));
  c.fillText("MISTER 400", 720, 31);

  const texture = new THREE.CanvasTexture(el);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  const usePhoto = (frame: number, img: HTMLImageElement) => {
    cover(c, img, 22 + frame * 340, 36, 300, 96);
    texture.needsUpdate = true;
  };
  return { texture, aspect: el.width / el.height, usePhoto };
}

/** A soft dark blot, for the shadow a print casts on the air behind it. */
function shadowTexture() {
  const [el, c] = canvas(128, 128);
  const g = c.createRadialGradient(64, 64, 10, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,0.9)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(el);
}

/** A flat ribbon along a curve, turning about its own length as it goes. */
function ribbon(curve: THREE.Curve<THREE.Vector3>, width: number, segments: number, twist: (t: number) => number) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  const facing = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const point = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    const side = new THREE.Vector3().crossVectors(tangent, facing).normalize().applyAxisAngle(tangent, twist(t));
    const a = point.clone().addScaledVector(side, width / 2);
    const b = point.clone().addScaledVector(side, -width / 2);
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
    uvs.push(t, 1, t, 0);
    if (i < segments) {
      const k = i * 2;
      index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

type PrintSpec = {
  /** A shot in public/auth/; the painter stands in without one or if it fails to load. */
  photo?: string;
  paint: Painter;
  ratio: number;
  height: number;
  at: [number, number, number];
  tilt: [number, number, number];
  polaroid?: boolean;
};

const PRINTS: PrintSpec[] = [
  { photo: "/auth/wedding.jpg", paint: portrait, ratio: 4 / 5, height: 2.5, at: [-0.4, 0.55, 0], tilt: [0.04, 0.18, -0.06], polaroid: true },
  { photo: "/auth/padel.jpg", paint: sunset, ratio: 3 / 2, height: 1.65, at: [-3.5, 1.35, -1.6], tilt: [0.08, 0.32, 0.07] },
  { photo: "/auth/dj.jpg", paint: sea, ratio: 3 / 2, height: 1.5, at: [2.55, 1.55, -1.2], tilt: [-0.05, -0.28, 0.05] },
  { photo: "/auth/fashion.jpg", paint: mountains, ratio: 3 / 2, height: 1.4, at: [-2.6, -1.55, -0.8], tilt: [-0.1, 0.25, -0.04] },
  { photo: "/auth/group.jpg", paint: city, ratio: 4 / 5, height: 1.9, at: [2.2, -1.25, -0.4], tilt: [0.06, -0.22, 0.08], polaroid: true },
  { photo: "/auth/flowers.jpg", paint: forest, ratio: 4 / 5, height: 1.6, at: [-5.7, -0.2, -3.6], tilt: [0, 0.4, 0.05] },
  { photo: "/auth/flowers.jpg", paint: facade, ratio: 4 / 5, height: 1.7, at: [5.2, 0.1, -3.4], tilt: [0.05, -0.38, -0.06] },
  { photo: "/auth/birthday-portrait.jpg", paint: dunes, ratio: 3 / 2, height: 1.3, at: [0.6, 3.0, -4.2], tilt: [0.15, 0.05, -0.04] },
  { photo: "/auth/padel.jpg", paint: sea, ratio: 1, height: 1.2, at: [-1.2, -3.1, -3.2], tilt: [-0.2, 0.1, 0.1] },
];

export function AuthScene({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = host.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      return; // No WebGL: the page's own background stands in.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);
    renderer.domElement.style.opacity = "0";
    renderer.domElement.style.transition = "opacity 1.2s ease";

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x000000, 12, 24);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
    const look = new THREE.Vector3(0, 0, -1.5);
    const world = new THREE.Group();
    scene.add(world);

    const ambient = new THREE.AmbientLight(0xffffff, 1.4);
    const key = new THREE.DirectionalLight(0xfff4e6, 1.1);
    key.position.set(-3, 4, 6);
    const safelight = new THREE.PointLight(0xffd6b0, 18, 0, 1.6);
    scene.add(ambient, key, safelight);

    const disposables: { dispose(): void }[] = [];
    const keep = <T extends { dispose(): void }>(item: T) => (disposables.push(item), item);

    // Prints, each with a soft shadow just behind it.
    const shadowMap = keep(shadowTexture());
    const shadowMaterial = keep(new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false, opacity: 0.5 }));
    const prints = PRINTS.map((spec, i) => {
      const { texture, aspect, usePhoto, usePainted } = printTexture(
        spec.paint,
        spec.ratio,
        7 + i * 13,
        !!spec.polaroid,
        `${String(12 + i).padStart(2, "0")}A`,
        !!spec.photo,
      );
      keep(texture);
      const geometry = keep(new THREE.PlaneGeometry(spec.height * aspect, spec.height));
      const material = keep(new THREE.MeshStandardMaterial({ map: texture, roughness: 0.55, metalness: 0, side: THREE.DoubleSide }));
      const group = new THREE.Group();
      const shadow = new THREE.Mesh(geometry, shadowMaterial);
      shadow.scale.set(1.2, 1.25, 1);
      shadow.position.set(0.12, -0.18, -0.06);
      group.add(shadow, new THREE.Mesh(geometry, material));
      group.position.set(...spec.at);
      group.rotation.set(...spec.tilt);
      world.add(group);
      return { group, spec, phase: i * 1.7, usePhoto, usePainted };
    });

    // The film strip, curling through the prints and slowly advancing.
    const film = filmTexture();
    keep(film.texture);
    // It weaves behind the prints: drawn first and without depth, so every print
    // covers it and a floating print never pokes through it.
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-9, -1.9, -5),
      new THREE.Vector3(-4.5, -0.4, -2.2),
      new THREE.Vector3(-0.5, -1.55, 0.9),
      new THREE.Vector3(3.6, 0.2, -1.6),
      new THREE.Vector3(8.5, 2.4, -4.5),
    ]);
    const stripWidth = 0.95;
    const stripGeometry = keep(ribbon(curve, stripWidth, 260, (t) => Math.sin(t * Math.PI * 1.6) * 0.9));
    film.texture.repeat.set(curve.getLength() / (stripWidth * film.aspect), 1);
    const stripMaterial = keep(
      new THREE.MeshStandardMaterial({
        map: film.texture,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        roughness: 0.35,
        metalness: 0.1,
        depthTest: false,
        depthWrite: false,
      }),
    );
    const strip = new THREE.Mesh(stripGeometry, stripMaterial);
    strip.renderOrder = -1;
    world.add(strip);

    // Dust drifting up through the light.
    const DUST = 520;
    const dustPositions = new Float32Array(DUST * 3);
    const rand = seeded(99);
    for (let i = 0; i < DUST; i++) {
      dustPositions[i * 3] = (rand() - 0.5) * 22;
      dustPositions[i * 3 + 1] = (rand() - 0.5) * 12;
      dustPositions[i * 3 + 2] = -8 + rand() * 12;
    }
    const dustGeometry = keep(new THREE.BufferGeometry());
    dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustMaterial = keep(new THREE.PointsMaterial({ size: 0.035, transparent: true, depthWrite: false }));
    scene.add(new THREE.Points(dustGeometry, dustMaterial));

    // Put the studio's photos on the prints and film as each one arrives (each file loads once).
    let disposed = false;
    const loading = new Map<string, Promise<HTMLImageElement | null>>();
    const load = (src: string) => {
      if (!loading.has(src)) loading.set(src, loadImage(src).catch(() => null));
      return loading.get(src)!;
    };
    const use = (src: string, apply: (img: HTMLImageElement) => void, fallback?: () => void) =>
      load(src).then((img) => {
        if (disposed) return;
        if (img) apply(img);
        else fallback?.();
        if (reduceMotion) render();
      });
    prints.forEach((print) => print.spec.photo && use(print.spec.photo, print.usePhoto, print.usePainted));
    FILM_PHOTOS.forEach((src, frame) => use(src, (img) => film.usePhoto(frame, img)));

    function applyTheme() {
      const dark = document.documentElement.classList.contains("dark");
      const ground = getComputedStyle(document.documentElement).getPropertyValue("--ground").trim() || (dark ? "#070708" : "#edebe6");
      (scene.fog as THREE.Fog).color.set(ground);
      ambient.intensity = dark ? 1.7 : 1.9;
      safelight.intensity = dark ? 14 : 8;
      shadowMaterial.opacity = dark ? 0.7 : 0.28;
      dustMaterial.color.set(dark ? "#f3e2c4" : "#6b675f");
      dustMaterial.opacity = dark ? 0.55 : 0.3;
      dustMaterial.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
      dustMaterial.needsUpdate = true;
      render();
    }

    function resize() {
      const { clientWidth: w, clientHeight: h } = container!;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      camera.aspect = w / h;
      // Wide screens keep the form on the right, so the prints gather on the left,
      // centred on the same line as the form card (the middle of the screen).
      // The card is a fixed height while the scene scales with the screen, so
      // the cluster is sized to roughly span the card: larger on short screens.
      const fit = Math.min(Math.max(860 / h, 0.8), 0.9);
      world.position.set(w >= 1024 ? -2.4 : 0, 0, 0);
      world.scale.setScalar(w >= 1024 ? fit : 0.8);
      camera.updateProjectionMatrix();
      render();
    }

    const pointer = new THREE.Vector2();
    const target = new THREE.Vector2();
    const onMove = (event: PointerEvent) => target.set((event.clientX / window.innerWidth) * 2 - 1, -((event.clientY / window.innerHeight) * 2 - 1));
    const onLeave = () => target.set(0, 0);

    let elapsed = 0;
    function render() {
      const intro = reduceMotion ? 1 : 1 - Math.pow(1 - Math.min(elapsed / 2.2, 1), 3);
      camera.position.set(pointer.x * 1.1, pointer.y * 0.7, 13.5 - intro * 3);
      camera.lookAt(look);
      safelight.position.set(world.position.x + pointer.x * 6, world.position.y + pointer.y * 4, 3.5);
      renderer.render(scene, camera);
    }

    const clock = new THREE.Clock();
    let frame = 0;
    function tick() {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;
      pointer.lerp(target, 1 - Math.pow(0.02, dt));

      for (const { group, spec, phase } of prints) {
        const depth = 1 + spec.at[2] * 0.15;
        group.position.y = spec.at[1] + Math.sin(elapsed * 0.6 + phase) * 0.09;
        group.rotation.x = spec.tilt[0] - pointer.y * 0.12 * depth;
        group.rotation.y = spec.tilt[1] + pointer.x * 0.16 * depth;
        group.rotation.z = spec.tilt[2] + Math.sin(elapsed * 0.35 + phase) * 0.025;
      }
      film.texture.offset.x = (film.texture.offset.x - dt * 0.035) % 1;
      for (let i = 0; i < DUST; i++) {
        const y = i * 3 + 1;
        dustPositions[y] += dt * (0.05 + (i % 7) * 0.012);
        dustPositions[y - 1] += Math.sin(elapsed * 0.4 + i) * dt * 0.03;
        if (dustPositions[y] > 6) dustPositions[y] = -6;
      }
      dustGeometry.attributes.position.needsUpdate = true;
      render();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    resize();
    applyTheme();
    requestAnimationFrame(() => (renderer.domElement.style.opacity = "1"));

    if (!reduceMotion) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      tick();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      observer.disconnect();
      themeObserver.disconnect();
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} aria-hidden="true" className={cn("pointer-events-none overflow-hidden", className)} />;
}
