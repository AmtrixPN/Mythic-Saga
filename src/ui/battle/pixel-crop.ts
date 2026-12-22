/** Battlefields are drawn on a 270x360 grid and exported four times larger. */
export const PIXEL_GRID = 4;
const MAX_CELL = 5;

/**
 * How to copy a pixel-art battlefield into the backdrop canvas so every art pixel becomes the same whole number
 * of canvas pixels. That keeps the pixels square and even; the GPU then only has to soften the last edge while
 * the view zooms, so nothing shimmers. Covers the box, centred, anchored to the top.
 *
 * `physicalWidth` is how many screen pixels wide the box is.
 */
export function pixelCrop(imgW: number, imgH: number, boxW: number, boxH: number, physicalWidth: number) {
  const gridW = imgW / PIXEL_GRID, gridH = imgH / PIXEL_GRID;
  const k = Math.max(boxW / gridW, boxH / gridH);
  const cols = Math.min(gridW, Math.round(boxW / k)), rows = Math.min(gridH, Math.round(boxH / k));
  const cell = Math.max(1, Math.min(MAX_CELL, Math.ceil(physicalWidth / cols)));
  return {
    sx: Math.floor((gridW - cols) / 2) * PIXEL_GRID, sw: cols * PIXEL_GRID, sh: rows * PIXEL_GRID,
    width: cols * cell, height: rows * cell, cell,
  };
}
