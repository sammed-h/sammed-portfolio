export interface PortraitParticleData {
  count: number;
  aspectRatio: number;
  worldWidth: number;
  worldHeight: number;
  targetPositions: Float32Array;
  scatterPositions: Float32Array;
  currentPositions: Float32Array;
  velocities: Float32Array;
  sizes: Float32Array;
  alphas: Float32Array;
  shades: Float32Array;
  seeds: Float32Array;
  energies: Float32Array;
}

export interface ParticleSamplingOptions {
  maxParticles: number;
  worldHeight?: number;
  sampleResolution?: number;
}

function deterministicHash(x: number, y: number, salt = 0): number {
  const h = Math.sin(x * 127.1 + y * 311.7 + salt * 74.7) * 43758.5453123;
  return h - Math.floor(h);
}

export function loadPortraitImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load portrait image: ${src}`));
    img.src = src;
  });
}

function isDarkBackdrop(data: Uint8ClampedArray, width: number): boolean {
  let sumLum = 0;
  let samples = 0;
  const patch = Math.min(8, Math.floor(width * 0.05));
  for (let y = 0; y < patch; y++) {
    for (let x = 0; x < patch; x++) {
      const l = (y * width + x) * 4;
      const r = (y * width + (width - 1 - x)) * 4;
      sumLum +=
        (0.299 * data[l] + 0.587 * data[l + 1] + 0.114 * data[l + 2]) / 255;
      sumLum +=
        (0.299 * data[r] + 0.587 * data[r + 1] + 0.114 * data[r + 2]) / 255;
      samples += 2;
    }
  }
  return sumLum / Math.max(1, samples) < 0.16;
}

/**
 * Samples the monochrome portrait on an offscreen HTML Canvas into up to ~82,000
 * pure interactive particles (zero background image) matching the attached stipple portrait.
 */
export function samplePortraitParticles(
  image: HTMLImageElement,
  options: ParticleSamplingOptions,
): PortraitParticleData {
  const {
    maxParticles,
    worldHeight = 4.6,
    sampleResolution = 480,
  } = options;

  const aspectRatio =
    image.naturalWidth > 0 && image.naturalHeight > 0
      ? image.naturalWidth / image.naturalHeight
      : 1;

  const canvasHeight = sampleResolution;
  const canvasWidth = Math.max(1, Math.round(sampleResolution * aspectRatio));
  const worldWidth = worldHeight * aspectRatio;

  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Could not initialize offscreen 2D canvas context");
  }

  ctx.drawImage(image, 0, 0, canvasWidth, canvasHeight);
  const { data } = ctx.getImageData(0, 0, canvasWidth, canvasHeight);

  const darkBg = isDarkBackdrop(data, canvasWidth);
  const totalPixels = canvasWidth * canvasHeight;
  const lumMap = new Float32Array(totalPixels);
  for (let i = 0; i < totalPixels; i++) {
    const p = i * 4;
    lumMap[i] = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255;
  }

  interface Candidate {
    tx: number;
    ty: number;
    tz: number;
    size: number;
    alpha: number;
    shade: number;
    seed: number;
    weight: number;
  }

  const candidates: Candidate[] = [];

  for (let y = 0; y < canvasHeight; y++) {
    const yNorm = y / canvasHeight;
    for (let x = 0; x < canvasWidth; x++) {
      const xNorm = x / canvasWidth;
      const idx = y * canvasWidth + x;
      const lum = lumMap[idx];

      if (darkBg && lum < 0.055) continue;
      if (!darkBg && lum > 0.85) continue;

      const seed = deterministicHash(x, y, 1);

      // Smooth elliptical falloff from face center avoids any rectangular seam or neck line
      const dxFace = (xNorm - 0.5) / 0.28;
      const dyFace = (yNorm - 0.36) / 0.28;
      const faceT = Math.max(0, 1 - Math.hypot(dxFace, dyFace));
      const faceSmooth = faceT * faceT * (3 - 2 * faceT);

      const gammaExp = 0.8 - 0.08 * faceSmooth;
      const boost = 1.08 + 0.1 * faceSmooth;
      const lifted = Math.min(1, Math.pow(lum, gammaExp) * boost);
      const shade = lifted;
      const alpha = Math.min(1, 0.45 + lifted * 0.55);

      // 0.92 cell jitter prevents moiré grid lines while keeping facial details razor sharp
      const jitterX =
        ((deterministicHash(x, y, 10) - 0.5) * 0.92) / canvasWidth;
      const jitterY =
        ((deterministicHash(x, y, 11) - 0.5) * 0.92) / canvasHeight;

      const tx = (xNorm + jitterX - 0.5) * worldWidth;
      const ty = (0.5 - (yNorm + jitterY)) * worldHeight;
      const tz = (shade - 0.45) * 0.18 + (-0.02 + 0.08 * faceSmooth);

      candidates.push({
        tx,
        ty,
        tz,
        size: 0.76 + lum * 0.34,
        alpha,
        shade,
        seed,
        weight: 0.75 + lum * 0.5 + 0.45 * faceSmooth,
      });
    }
  }

  let selected = candidates;
  if (candidates.length > maxParticles) {
    const keepRatio = maxParticles / candidates.length;
    selected = candidates.filter((c, i) => {
      const bias =
        c.weight > 1.3 ? Math.min(0.99, keepRatio * 1.18) : keepRatio * 0.92;
      return deterministicHash(i, c.seed * 100, 17) < bias;
    });
    if (selected.length > maxParticles) {
      selected = selected.slice(0, maxParticles);
    }
  }

  const count = selected.length;
  const targetPositions = new Float32Array(count * 3);
  const scatterPositions = new Float32Array(count * 3);
  const currentPositions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const shades = new Float32Array(count);
  const seeds = new Float32Array(count);
  const energies = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const c = selected[i];
    const i3 = i * 3;

    targetPositions[i3] = c.tx;
    targetPositions[i3 + 1] = c.ty;
    targetPositions[i3 + 2] = c.tz;

    const angle = deterministicHash(i, c.tx, 21) * Math.PI * 2;
    const radius = 3.2 + deterministicHash(i, c.ty, 22) * 6.5;
    const zScatter = (deterministicHash(i, c.seed, 23) - 0.4) * 5.6;

    const sx = c.tx * 1.55 + Math.cos(angle) * radius;
    const sy = c.ty * 1.45 + Math.sin(angle) * radius * 0.82;
    const sz = c.tz + zScatter;

    scatterPositions[i3] = sx;
    scatterPositions[i3 + 1] = sy;
    scatterPositions[i3 + 2] = sz;

    currentPositions[i3] = sx;
    currentPositions[i3 + 1] = sy;
    currentPositions[i3 + 2] = sz;

    sizes[i] = c.size;
    alphas[i] = c.alpha;
    shades[i] = c.shade;
    seeds[i] = c.seed;
  }

  return {
    count,
    aspectRatio,
    worldWidth,
    worldHeight,
    targetPositions,
    scatterPositions,
    currentPositions,
    velocities,
    sizes,
    alphas,
    shades,
    seeds,
    energies,
  };
}
