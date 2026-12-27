import { SLICE_ANGLE, SLICE_COUNT } from '../data/categories';

/**
 * Pure angle utilities guaranteeing 100% agreement between the visual wheel
 * pointer at 12 o'clock and the selected category index.
 *
 * Coordinate convention:
 * - Slices are laid out clockwise starting at 0 deg (12 o'clock).
 * - Slice i spans [i * 60, (i + 1) * 60).
 * - Rotating the wheel clockwise by `rotationDeg` brings original angle
 *   `theta = (360 - (rotationDeg % 360)) % 360` under the top pointer.
 */
export function normalizeAngle(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function getSliceIndexAtRotation(rotationDeg: number): number {
  const wheelAngleUnderPointer = normalizeAngle(-rotationDeg);
  return Math.floor(wheelAngleUnderPointer / SLICE_ANGLE) % SLICE_COUNT;
}

/**
 * Generates a realistic target rotation strictly ahead of `currentRotation`
 * that lands randomly inside the chosen slice while keeping a safe margin
 * away from divider pegs so the pointer never stops ambiguously on a border.
 */
export function computeTargetRotation(
  currentRotation: number,
  targetSliceIndex: number,
  minFullTurns = 5,
  maxFullTurns = 8
): {
  targetRotation: number;
  verifiedSliceIndex: number;
} {
  const pegSafetyMargin = 8; // degrees inside each edge of the 60-degree wedge
  const randomOffsetInSlice =
    pegSafetyMargin + Math.random() * (SLICE_ANGLE - pegSafetyMargin * 2);
  const wheelAngleAtStop =
    targetSliceIndex * SLICE_ANGLE + randomOffsetInSlice;

  // Desired rotation modulo 360 so `wheelAngleAtStop` arrives under 12 o'clock
  const desiredMod = normalizeAngle(-wheelAngleAtStop);
  const currentMod = normalizeAngle(currentRotation);
  const deltaToMod = normalizeAngle(desiredMod - currentMod);

  const fullTurns =
    minFullTurns + Math.floor(Math.random() * (maxFullTurns - minFullTurns + 1));

  // Add subtle extra turn if deltaToMod is tiny so spin always feels energetic
  const targetRotation = currentRotation + fullTurns * 360 + deltaToMod;

  // Verify the final slice directly from the computed rotation
  const verifiedSliceIndex = getSliceIndexAtRotation(targetRotation);

  return { targetRotation, verifiedSliceIndex };
}

/**
 * Returns which rim peg index has passed the top pointer.
 * With 6 pegs placed right on the slice dividers (0, 60, 120, 180, 240, 300),
 * every 60 degrees triggers a physical peg tick and flapper deflection.
 */
export function getPegCrossingIndex(rotationDeg: number, pegCount = 6): number {
  const step = 360 / pegCount;
  return Math.floor(rotationDeg / step);
}

/**
 * Realistic physical deceleration curve:
 * quick initial launch followed by a smooth, suspenseful long coast to rest.
 */
export function easeWheelDecelerate(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 4.2);
}

/**
 * Converts polar angle (0 deg = 12 o'clock, clockwise) to SVG Cartesian point.
 */
export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number
): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

/**
 * Builds an SVG wedge path string from `startAngle` to `endAngle` clockwise.
 */
export function describeWedgePath(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    `M ${cx} ${cy}`,
    `L ${end.x.toFixed(3)} ${end.y.toFixed(3)}`,
    `A ${radius} ${radius} 0 ${largeArc} 1 ${start.x.toFixed(3)} ${start.y.toFixed(3)}`,
    'Z',
  ].join(' ');
}
