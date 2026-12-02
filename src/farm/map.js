// The farm map, seen from above. One character per tile.
//   g = grass   d = dirt (planting area)   t = tree (blocks)   w = water (blocks)
export const TILE = 32;

const ROWS = [
  "tttttttttttttttttttt",
  "tggggggggggggggggggt",
  "tggggggggggggggwwwgt",
  "tggggggggggggggwwwgt",
  "tgggddddddddgggggggt",
  "tgggddddddddgggggggt",
  "tgggddddddddgggggggt",
  "tgggddddddddgggggggt",
  "tgggddddddddgggggggt",
  "tggggggggggggggggggt",
  "tggtgggggggggggtgggt",
  "tggggggggggggggggggt",
  "tggggggggggggggggggt",
  "tggggggggggggggggggt",
  "tttttttttttttttttttt",
];

export const MAP = ROWS;
export const COLS = ROWS[0].length;
export const LINES = ROWS.length;
export const WIDTH = COLS * TILE;
export const HEIGHT = LINES * TILE;

export function tileAt(col, row) {
  if (row < 0 || row >= LINES || col < 0 || col >= COLS) return "t";
  return ROWS[row][col];
}

export function isSolid(tile) {
  return tile === "t" || tile === "w";
}

// Where the farmer starts: on the grass just below the planting area.
export const START = { x: 7.5 * TILE, y: 10.5 * TILE };
