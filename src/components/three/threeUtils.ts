import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function createStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene
): THREE.Texture {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envMap = pmremGenerator.fromScene(envScene, 0.04).texture;
  scene.environment = envMap;
  pmremGenerator.dispose();
  return envMap;
}

export function afterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  registerTimer: (id: number) => void
): void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (!gl || typeof gl.fenceSync !== 'function') {
    const id = window.setTimeout(cb, 80);
    registerTimer(id);
    return;
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.ALREADY_SIGNALED;
    if (state === gl.UNSIGNALED) {
      const id = window.setTimeout(poll, 5);
      registerTimer(id);
    } else {
      if (sync) gl.deleteSync(sync);
      const id = window.setTimeout(cb, 80);
      registerTimer(id);
    }
  };
  const id = window.setTimeout(poll, 5);
  registerTimer(id);
}

export interface EarthTextureSet {
  albedo: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
  emissive: THREE.CanvasTexture;
}

// Converts (lonDeg, latDeg) into equirectangular canvas (x, y)
function lonLatToXY(lon: number, lat: number, w: number, h: number): [number, number] {
  const x = ((lon + 180) / 360) * w;
  const y = ((90 - lat) / 180) * h;
  return [x, y];
}

// Simplified authentic continent polygons [lon, lat] for crisp, recognizable 3D Earth
const CONTINENTS: Array<Array<[number, number]>> = [
  // North America
  [
    [-168, 65], [-160, 71], [-135, 70], [-125, 72], [-95, 74], [-78, 72], [-62, 66],
    [-55, 52], [-66, 44], [-75, 35], [-81, 25], [-89, 30], [-97, 26], [-96, 18],
    [-87, 21], [-83, 10], [-78, 8], [-85, 11], [-93, 15], [-105, 20], [-112, 28],
    [-117, 32], [-124, 41], [-125, 49], [-138, 59], [-154, 58], [-164, 54],
  ],
  // Greenland
  [
    [-52, 60], [-44, 60], [-20, 70], [-18, 81], [-45, 83], [-70, 77], [-56, 68],
  ],
  // South America
  [
    [-78, 9], [-71, 12], [-61, 10], [-50, 2], [-35, -6], [-38, -14], [-41, -22],
    [-48, -26], [-53, -34], [-62, -41], [-66, -51], [-70, -55], [-75, -48],
    [-73, -38], [-71, -20], [-77, -12], [-81, -4], [-79, 2],
  ],
  // Europe
  [
    [-9, 36], [-9, 43], [-2, 43], [-5, 48], [2, 51], [8, 54], [6, 60], [16, 69],
    [28, 71], [42, 67], [58, 69], [60, 56], [46, 44], [36, 45], [29, 41],
    [24, 38], [18, 40], [14, 44], [8, 44], [3, 42], [-5, 36],
  ],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 36], [10, 37], [15, 32], [25, 32], [33, 31],
    [43, 12], [51, 12], [44, 2], [40, -10], [35, -24], [28, -33], [18, -35],
    [14, -22], [12, -6], [8, 4], [2, 6], [-8, 5], [-15, 11],
  ],
  // Asia + Indian Subcontinent + SE Asia
  [
    [29, 41], [36, 42], [48, 40], [54, 25], [60, 25], [68, 23], [73, 19],
    [77, 8], [80.27, 13.08], [86, 20], [92, 21], [97, 16], [101, 2], [104, 1],
    [104, 10], [109, 13], [108, 21], [116, 23], [122, 31], [120, 39], [128, 40],
    [130, 35], [136, 44], [142, 54], [160, 60], [176, 66], [165, 70], [132, 72],
    [104, 77], [72, 73], [60, 69], [58, 52], [48, 44],
  ],
  // Japan Archipelago
  [
    [130, 31], [136, 34], [141, 38], [145, 44], [141, 45], [137, 37], [131, 34],
  ],
  // Indonesia / Maritime SE Asia
  [
    [95, 5], [105, -6], [114, -8], [118, -3], [115, 3], [108, 1], [99, 2],
  ],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [137, -12], [142, -11], [146, -18],
    [153, -27], [150, -37], [141, -38], [135, -34], [127, -32], [115, -34], [113, -26],
  ],
];

const TRADE_PORTS: Array<{ lon: number; lat: number; primary?: boolean }> = [
  { lon: 80.27, lat: 13.08, primary: true }, // Chennai Head Office
  { lon: 103.82, lat: 1.35 }, // Singapore
  { lon: 55.27, lat: 25.2 }, // Dubai Jebel Ali
  { lon: 4.48, lat: 51.92 }, // Rotterdam
  { lon: 121.47, lat: 31.23 }, // Shanghai
  { lon: 139.77, lat: 35.65 }, // Tokyo
  { lon: -118.24, lat: 33.74 }, // Los Angeles
  { lon: -74.0, lat: 40.71 }, // New York
  { lon: 18.42, lat: -33.92 }, // Cape Town
  { lon: 151.21, lat: -33.87 }, // Sydney
  { lon: -46.33, lat: -23.96 }, // Santos
  { lon: 72.87, lat: 19.07 }, // Mumbai JNPT
];

export function createEarthTextures(maxAnisotropy: number): EarthTextureSet {
  const w = 1024;
  const h = 512;

  // 1. Albedo Canvas
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = w;
  albedoCanvas.height = h;
  const ctx = albedoCanvas.getContext('2d')!;

  const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
  oceanGrad.addColorStop(0, '#071426');
  oceanGrad.addColorStop(0.5, '#040c1a');
  oceanGrad.addColorStop(1, '#071426');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle bathymetric graticules
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
  ctx.lineWidth = 1;
  for (let lon = -150; lon <= 180; lon += 30) {
    const [x] = lonLatToXY(lon, 0, w, h);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const [, y] = lonLatToXY(0, lat, w, h);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Continents fill + shoreline glow
  ctx.save();
  ctx.fillStyle = '#0f2744';
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';

  for (const poly of CONTINENTS) {
    ctx.beginPath();
    poly.forEach(([lon, lat], idx) => {
      const [x, y] = lonLatToXY(lon, lat, w, h);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Internal land grid micro-dots for cartographic texture
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = 'rgba(56, 189, 248, 0.06)';
  for (let gx = 0; gx < w; gx += 12) {
    for (let gy = 0; gy < h; gy += 12) {
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
  }
  ctx.restore();

  // 2. Roughness Map (Oceans shinier = darker roughness, Continents rougher = lighter)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#404040'; // ocean specular
  rCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#d4d4d4'; // matte land
  for (const poly of CONTINENTS) {
    rCtx.beginPath();
    poly.forEach(([lon, lat], idx) => {
      const [x, y] = lonLatToXY(lon, lat, w, h);
      if (idx === 0) rCtx.moveTo(x, y);
      else rCtx.lineTo(x, y);
    });
    rCtx.closePath();
    rCtx.fill();
  }

  // 3. Emissive Map (Trade hub lights & coastlines)
  const emCanvas = document.createElement('canvas');
  emCanvas.width = w;
  emCanvas.height = h;
  const eCtx = emCanvas.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  eCtx.strokeStyle = 'rgba(6, 182, 212, 0.25)';
  eCtx.lineWidth = 1.2;
  for (const poly of CONTINENTS) {
    eCtx.beginPath();
    poly.forEach(([lon, lat], idx) => {
      const [x, y] = lonLatToXY(lon, lat, w, h);
      if (idx === 0) eCtx.moveTo(x, y);
      else eCtx.lineTo(x, y);
    });
    eCtx.closePath();
    eCtx.stroke();
  }

  for (const port of TRADE_PORTS) {
    const [px, py] = lonLatToXY(port.lon, port.lat, w, h);
    const radius = port.primary ? 16 : 9;
    const g = eCtx.createRadialGradient(px, py, 0, px, py, radius);
    g.addColorStop(0, port.primary ? 'rgba(103, 232, 249, 1)' : 'rgba(34, 211, 238, 0.85)');
    g.addColorStop(0.5, 'rgba(6, 182, 212, 0.35)');
    g.addColorStop(1, 'rgba(6, 182, 212, 0)');
    eCtx.fillStyle = g;
    eCtx.beginPath();
    eCtx.arc(px, py, radius, 0, Math.PI * 2);
    eCtx.fill();
  }

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.anisotropy = maxAnisotropy;

  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.anisotropy = maxAnisotropy;

  const emissive = new THREE.CanvasTexture(emCanvas);
  emissive.colorSpace = THREE.SRGBColorSpace;
  emissive.anisotropy = maxAnisotropy;

  return { albedo, roughness, emissive };
}

export function latLonToVector3(latDeg: number, lonDeg: number, radius: number, out: THREE.Vector3): THREE.Vector3 {
  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = (lonDeg + 180) * (Math.PI / 180);
  out.set(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
  return out;
}

export function createCorrugatedContainerTexture(
  baseColor: string,
  stripeColor: string,
  unitCode: string,
  maxAnisotropy: number
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const w = 512;
  const h = 256;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, w, h);

  // Corrugation ribs
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  const ribStep = 14;
  for (let x = 22; x < w - 22; x += ribStep) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.fillRect(x, 12, 4, h - 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(x + 4, 12, 3, h - 24);

    bCtx.fillStyle = '#2a2a2a';
    bCtx.fillRect(x, 10, 5, h - 20);
    bCtx.fillStyle = '#dedede';
    bCtx.fillRect(x + 5, 10, 5, h - 20);
  }

  // Frame rails
  ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
  ctx.fillRect(0, 0, w, 14);
  ctx.fillRect(0, h - 14, w, 14);
  ctx.fillRect(0, 0, 18, h);
  ctx.fillRect(w - 18, 0, 18, h);

  // Brand stripe & ISO stenciling
  ctx.fillStyle = stripeColor;
  ctx.fillRect(36, 48, 175, 18);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(unitCode, 38, 96);
  ctx.font = '14px monospace';
  ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.fillText('SMART LINK · 45G1', 38, 120);
  ctx.fillText('MAX GROSS 30,480 KG', 38, 144);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}
