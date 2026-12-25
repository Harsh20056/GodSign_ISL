const MARGIN = 0.08;

/**
 * The square part of a dataset photo (0–1 on each side) that contains the hands.
 * The photo and the skeleton use the same square, so they line up.
 */
export const getSignCrop = (hands) => {
  const points = hands.flat();
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];

  const size = Math.min(1, Math.max(right - left, bottom - top) + MARGIN * 2);
  const keepInside = (centre) => Math.min(Math.max(centre - size / 2, 0), 1 - size);
  return { x: keepInside((left + right) / 2), y: keepInside((top + bottom) / 2), size };
};
