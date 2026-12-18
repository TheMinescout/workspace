/** Adjustable face diameter for the two chop products, in millimetres. */
export const CHOP_DIAMETER = { min: 20, max: 60, initial: 40 } as const;

/** Clamp a requested face diameter into the offered range. */
export function clampDiameter(mm: number) {
  if (!Number.isFinite(mm)) return CHOP_DIAMETER.initial;
  return Math.min(CHOP_DIAMETER.max, Math.max(CHOP_DIAMETER.min, Math.round(mm)));
}

/**
 * Layer-line pitch in the 200-unit stamp viewBox. A larger face shows finer
 * layers at the same on-screen size, so the pitch scales inversely with the
 * diameter; the clamps keep the pattern legible at the extremes.
 */
export function layerPitchFor(diameterMm: number) {
  return Math.max(1.1, Math.min(4.8, 96 / clampDiameter(diameterMm)));
}
