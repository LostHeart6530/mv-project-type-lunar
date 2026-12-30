import { Easing, interpolate } from "remotion";

const VIEWPORT_W = 1920;
const VIEWPORT_H = 1080;

/**
 * Computes the mathematically exact minimum uniform scale required so that a
 * 1920x1080 image transformed around its center ("50% 50%") via:
 *   translate3d(tx, ty, 0) rotate(rotDeg) scale(s) [scaleX(-1)]
 * NEVER exposes a single pixel of canvas edge anywhere along the 4 viewport borders.
 */
export const computeMinSafeScale = (
  tx: number,
  ty: number,
  rotDeg: number,
  cushion = 0.018
): number => {
  const rad = (Math.abs(rotDeg) * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const halfW = VIEWPORT_W / 2;
  const halfH = VIEWPORT_H / 2;

  const minScaleX = ((halfW + Math.abs(tx)) * c + (halfH + Math.abs(ty)) * s) / halfW;
  const minScaleY = ((halfW + Math.abs(tx)) * s + (halfH + Math.abs(ty)) * c) / halfH;
  return Math.max(1.0, minScaleX, minScaleY) + cushion;
};

export interface SafeTransformInput {
  /** Desired uniform scale (automatically clamped up if needed to avoid edge leaks) */
  scale: number;
  /** Desired horizontal pixel offset after centering */
  tx?: number;
  /** Desired vertical pixel offset after centering */
  ty?: number;
  /** Desired Dutch roll in degrees */
  rotDeg?: number;
  /** Optional horizontal mirror — ALWAYS applied safely around 50% 50% center! */
  mirrorX?: boolean;
  /**
   * Optional normalized focal point (0..1, default 0.5, 0.5) to zoom toward.
   * Converted into a safe centered pan so mirroring + rotation NEVER leak borders!
   */
  focusX?: number;
  focusY?: number;
}

export interface SafeTransformResult {
  transform: string;
  transformOrigin: "50% 50%";
  tx: number;
  ty: number;
  rotDeg: number;
  scale: number;
}

/**
 * Produces a 100% edge-safe CSS transform centered on 50% 50%.
 * Solves the off-center transformOrigin + scaleX(-1) border-leak bug permanently.
 */
export const buildSafeTransform = ({
  scale,
  tx = 0,
  ty = 0,
  rotDeg = 0,
  mirrorX = false,
  focusX = 0.5,
  focusY = 0.5,
}: SafeTransformInput): SafeTransformResult => {
  // Convert focal-point framing into centered translation.
  // When scale > 1, shifting image by -(focus - 0.5) * size * (scale - 1) brings focus toward center.
  const effectiveFocusX = mirrorX ? 1 - focusX : focusX;
  const zoomExcess = Math.max(0, scale - 1);
  const rawTx = tx - (effectiveFocusX - 0.5) * VIEWPORT_W * zoomExcess;
  const rawTy = ty - (focusY - 0.5) * VIEWPORT_H * zoomExcess;

  // Clamp pan within a generous but controlled envelope so scale doesn't blow up unnecessarily,
  // while still guaranteeing zero exposed borders via computeMinSafeScale.
  const maxPanX = VIEWPORT_W * 0.24 * Math.max(0.5, zoomExcess + 0.35);
  const maxPanY = VIEWPORT_H * 0.24 * Math.max(0.5, zoomExcess + 0.35);
  const clampedTx = Math.max(-maxPanX, Math.min(maxPanX, rawTx));
  const clampedTy = Math.max(-maxPanY, Math.min(maxPanY, rawTy));

  const safeScale = Math.max(scale, computeMinSafeScale(clampedTx, clampedTy, rotDeg));
  const mirrorStr = mirrorX ? " scaleX(-1)" : "";

  return {
    transform: `translate3d(${clampedTx.toFixed(2)}px, ${clampedTy.toFixed(2)}px, 0) rotate(${rotDeg.toFixed(2)}deg) scale(${safeScale.toFixed(4)})${mirrorStr}`,
    transformOrigin: "50% 50%",
    tx: clampedTx,
    ty: clampedTy,
    rotDeg,
    scale: safeScale,
  };
};

export type FlightPreset =
  | "soar-arc-right"
  | "soar-arc-left"
  | "dive-rush"
  | "float-drift"
  | "hero-climb";

export interface SoaringCameraOptions {
  /** Current local frame inside the composition */
  frame: number;
  /** Shot start frame */
  start: number;
  /** Shot end frame */
  end: number;
  /** Beat-synced kick envelope (0..1) */
  kickEnv: number;
  /** Aerodynamic flight profile */
  preset: FlightPreset;
  /** Optional entry swoop-in strength (default 1.0, set 0 for soft crossfades) */
  entryBurst?: number;
  /** Optional extra zoom (e.g. face push-in) */
  extraZoom?: number;
  /** Optional extra focal point to bias toward during zoom */
  focusX?: number;
  focusY?: number;
}

/**
 * Generates an agile, aerodynamic "weaving through clouds & sky" camera transform
 * with coupled Dutch banking, musical-bar S-curves, entry cloud-break swoop,
 * and beat-synced air-current surge — mathematically guaranteed never to leak edges.
 */
export const computeSoaringCamera = ({
  frame,
  start,
  end,
  kickEnv,
  preset,
  entryBurst = 1.0,
  extraZoom = 0,
  focusX = 0.5,
  focusY = 0.5,
}: SoaringCameraOptions): SafeTransformResult => {
  const dur = Math.max(1, end - start);
  const local = Math.max(0, frame - start);
  const p = Math.max(0, Math.min(1, local / dur));

  // Exponential cloud-break swoop-in on shot entry (first 26 frames)
  const swoop =
    entryBurst > 0
      ? interpolate(local, [0, 26], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.exp),
        }) * entryBurst
      : 0;

  // Musical bar phase (4 beats = 96 frames @ 150 BPM)
  const barAngle = (local / 96) * Math.PI * 2;
  const halfBarAngle = (local / 48) * Math.PI * 2;

  let tx = 0;
  let ty = 0;
  let rotDeg = 0;
  let baseScale = 1.08;

  switch (preset) {
    case "soar-arc-right": {
      // Bank left on entry, sweep gracefully across the cloud sea to the right & climb skyward
      tx =
        interpolate(p, [0, 0.5, 1], [58, -12, -62]) +
        Math.sin(barAngle) * 28;
      ty =
        interpolate(p, [0, 0.45, 1], [36, -16, -34]) +
        Math.cos(barAngle * 0.85) * 18 -
        kickEnv * 7;
      rotDeg =
        -3.2 * swoop +
        interpolate(p, [0, 0.45, 1], [2.4, -2.2, 1.4]) +
        Math.cos(barAngle) * 1.15;
      baseScale = 1.12 + swoop * 0.14 + p * 0.11 + kickEnv * 0.024;
      break;
    }

    case "soar-arc-left": {
      // Sweeping mirror S-curve banking right -> gliding left through sunlit sky layers
      tx =
        interpolate(p, [0, 0.5, 1], [-56, 14, 60]) -
        Math.sin(barAngle) * 28;
      ty =
        interpolate(p, [0, 0.55, 1], [32, -18, -30]) +
        Math.sin(barAngle * 0.9) * 16 -
        kickEnv * 7;
      rotDeg =
        3.2 * swoop +
        interpolate(p, [0, 0.5, 1], [-2.4, 2.3, -1.2]) -
        Math.cos(barAngle) * 1.15;
      baseScale = 1.12 + swoop * 0.14 + p * 0.11 + kickEnv * 0.024;
      break;
    }

    case "dive-rush": {
      // High-velocity forward tunnel rush slicing through wind / freezing rain
      tx =
        interpolate(p, [0, 1], [44, -46]) +
        Math.sin(halfBarAngle) * 22;
      ty =
        interpolate(p, [0, 1], [-18, 22]) +
        Math.cos(halfBarAngle * 1.2) * 14;
      rotDeg =
        -3.8 * swoop +
        Math.sin(barAngle * 1.35) * 2.1 +
        (kickEnv - 0.3) * 1.1;
      baseScale = 1.11 + swoop * 0.16 + p * 0.15 + kickEnv * 0.03;
      break;
    }

    case "float-drift": {
      // Weightless orbital sky/ocean buoyancy — gentle helical Lissajous drift
      tx = Math.sin(barAngle * 0.75 + 0.4) * 42 + interpolate(p, [0, 1], [-18, 22]);
      ty = Math.cos(barAngle * 0.65) * 26 + interpolate(p, [0, 1], [24, -24]);
      rotDeg = Math.sin(barAngle * 0.65) * 2.0 + interpolate(p, [0, 1], [-1.4, 1.5]);
      baseScale = 1.10 + swoop * 0.08 + p * 0.10 + Math.sin(halfBarAngle * 0.5) * 0.015 + kickEnv * 0.016;
      break;
    }

    case "hero-climb": {
      // Dramatic low-to-high crane rise with triumphant forward air-surge
      tx = Math.sin(barAngle * 0.8) * 24 + interpolate(p, [0, 1], [-26, 26]);
      ty = interpolate(p, [0, 1], [42, -38]) - kickEnv * 8;
      rotDeg =
        2.6 * swoop +
        interpolate(p, [0, 0.5, 1], [-1.8, 1.2, -0.6]) +
        Math.sin(barAngle) * 0.9;
      baseScale = 1.11 + swoop * 0.13 + p * 0.12 + kickEnv * 0.025;
      break;
    }
  }

  return buildSafeTransform({
    scale: baseScale + extraZoom,
    tx,
    ty,
    rotDeg,
    focusX,
    focusY,
  });
};

export interface MacroFaceCameraOptions {
  /** Current local frame inside the composition */
  frame: number;
  /** Shot start frame */
  start: number;
  /** Shot end frame */
  end: number;
  /** Beat-synced kick envelope (0..1) */
  kickEnv: number;
  /** Normalized (0..1) eye-bridge / face center in the source artwork */
  focusX: number;
  focusY: number;
  /** Desired normalized screen position for the face (default 0.50, 0.44) */
  targetX?: number;
  targetY?: number;
  /** Initial zoom scale (e.g. 2.05 for true macro face close-up) */
  startScale: number;
  /** Ending zoom scale (e.g. 2.40 for slow emotional push-in) */
  endScale: number;
  /** Crisp entry micro-swoop overshoot (default 0.12) */
  entryBurst?: number;
  /** Gentle organic macro breathing sway in pixels (default 14) */
  driftPx?: number;
  /** Gentle Dutch sway in degrees (default 0.9) */
  swayDeg?: number;
  /** Optional additive zoom (e.g. prism dive acceleration) */
  extraZoom?: number;
  /** Optional additive rotation in degrees */
  extraRot?: number;
}

/**
 * Pinpoint eye-locked extreme close-up ("macro face") camera generator.
 * Exact math places (focusX, focusY) directly at (targetX, targetY) on the 1920x1080 stage,
 * with subtle rhythmic breathing and analytical edge-safety guaranteed via computeMinSafeScale.
 */
export const computeMacroFaceCamera = ({
  frame,
  start,
  end,
  kickEnv,
  focusX,
  focusY,
  targetX = 0.5,
  targetY = 0.44,
  startScale,
  endScale,
  entryBurst = 0.12,
  driftPx = 14,
  swayDeg = 0.9,
  extraZoom = 0,
  extraRot = 0,
}: MacroFaceCameraOptions): SafeTransformResult => {
  const dur = Math.max(1, end - start);
  const local = Math.max(0, frame - start);
  const p = Math.max(0, Math.min(1, local / dur));

  const swoop =
    entryBurst > 0
      ? interpolate(local, [0, 22], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.exp),
        }) * entryBurst
      : 0;

  const barAngle = (local / 96) * Math.PI * 2;
  const smoothP = Easing.inOut(Easing.sin)(p);
  const desiredScale =
    startScale + (endScale - startScale) * smoothP + swoop + kickEnv * 0.024 + extraZoom;

  const driftX = Math.sin(barAngle * 0.65) * driftPx;
  const driftY = Math.cos(barAngle * 0.55) * (driftPx * 0.65) - kickEnv * 4.5;
  const rotDeg = Math.sin(barAngle * 0.5) * swayDeg - swoop * 6.5 + extraRot;

  // CSS applies scale(s) around 50% 50%, then translate3d(tx, ty, 0).
  // So point (focusX, focusY) lands at:
  //   screenX = 0.5*W + (focusX - 0.5)*W*s + tx
  // Solving screenX = targetX*W gives exact lock-on translation:
  const tx = (targetX - 0.5) * VIEWPORT_W - (focusX - 0.5) * VIEWPORT_W * desiredScale + driftX;
  const ty = (targetY - 0.5) * VIEWPORT_H - (focusY - 0.5) * VIEWPORT_H * desiredScale + driftY;

  const safeScale = Math.max(desiredScale, computeMinSafeScale(tx, ty, rotDeg, 0.015));

  return {
    transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rotDeg.toFixed(2)}deg) scale(${safeScale.toFixed(4)})`,
    transformOrigin: "50% 50%",
    tx,
    ty,
    rotDeg,
    scale: safeScale,
  };
};
