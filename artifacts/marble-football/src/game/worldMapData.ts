import type { ImperialismState } from "./imperialism";

const WORLD_W = 60;
const WORLD_H = 30;
const MAX_DIST = 12;

interface Seed {
  countryIndex: number;
  x: number;
  y: number;
}

const SEEDS: Seed[] = [
  { countryIndex: 0, x: 22, y: 17 },
  { countryIndex: 0, x: 21, y: 15 },
  { countryIndex: 0, x: 23, y: 19 },
  { countryIndex: 0, x: 20, y: 18 },
  { countryIndex: 0, x: 24, y: 17 },

  { countryIndex: 1, x: 32, y: 7 },

  { countryIndex: 2, x: 19, y: 22 },
  { countryIndex: 2, x: 19, y: 24 },
  { countryIndex: 2, x: 20, y: 21 },

  { countryIndex: 3, x: 30, y: 8 },
  { countryIndex: 3, x: 29, y: 7 },

  { countryIndex: 4, x: 29, y: 9 },

  { countryIndex: 5, x: 30, y: 6 },

  { countryIndex: 6, x: 32, y: 9 },

  { countryIndex: 7, x: 28, y: 9 },

  { countryIndex: 8, x: 31, y: 6 },

  { countryIndex: 9, x: 31, y: 7 },

  { countryIndex: 10, x: 33, y: 9 },

  { countryIndex: 11, x: 21, y: 21 },

  { countryIndex: 12, x: 53, y: 9 },
  { countryIndex: 12, x: 54, y: 8 },

  { countryIndex: 13, x: 13, y: 11 },
  { countryIndex: 13, x: 12, y: 12 },

  { countryIndex: 14, x: 52, y: 9 },

  { countryIndex: 15, x: 31, y: 14 },
  { countryIndex: 15, x: 32, y: 15 },

  { countryIndex: 16, x: 14, y: 9 },
  { countryIndex: 16, x: 16, y: 9 },
  { countryIndex: 16, x: 12, y: 10 },
  { countryIndex: 16, x: 18, y: 10 },

  { countryIndex: 17, x: 14, y: 6 },
  { countryIndex: 17, x: 12, y: 5 },
  { countryIndex: 17, x: 16, y: 5 },
  { countryIndex: 17, x: 10, y: 6 },
  { countryIndex: 17, x: 18, y: 6 },
  { countryIndex: 17, x: 8, y: 5 },

  { countryIndex: 18, x: 18, y: 14 },
  { countryIndex: 18, x: 17, y: 15 },

  { countryIndex: 19, x: 18, y: 23 },
  { countryIndex: 19, x: 18, y: 25 },

  { countryIndex: 20, x: 17, y: 17 },
  { countryIndex: 20, x: 17, y: 19 },

  { countryIndex: 21, x: 16, y: 15 },

  { countryIndex: 22, x: 34, y: 7 },

  { countryIndex: 23, x: 33, y: 5 },
  { countryIndex: 23, x: 33, y: 4 },

  { countryIndex: 24, x: 32, y: 6 },

  { countryIndex: 25, x: 31, y: 8 },

  { countryIndex: 26, x: 37, y: 9 },
  { countryIndex: 26, x: 38, y: 9 },

  { countryIndex: 27, x: 34, y: 9 },

  { countryIndex: 28, x: 36, y: 7 },
  { countryIndex: 28, x: 37, y: 6 },

  { countryIndex: 29, x: 35, y: 8 },

  { countryIndex: 30, x: 31, y: 5 },

  { countryIndex: 31, x: 33, y: 8 },

  { countryIndex: 32, x: 33, y: 7 },

  { countryIndex: 33, x: 34, y: 8 },

  { countryIndex: 34, x: 29, y: 10 },

  { countryIndex: 35, x: 27, y: 13 },

  { countryIndex: 36, x: 30, y: 14 },

  { countryIndex: 37, x: 33, y: 14 },

  { countryIndex: 38, x: 35, y: 10 },
  { countryIndex: 38, x: 36, y: 11 },

  { countryIndex: 39, x: 34, y: 20 },
  { countryIndex: 39, x: 35, y: 21 },

  { countryIndex: 40, x: 38, y: 11 },
  { countryIndex: 40, x: 39, y: 12 },

  { countryIndex: 41, x: 40, y: 10 },
  { countryIndex: 41, x: 41, y: 9 },

  { countryIndex: 42, x: 52, y: 20 },
  { countryIndex: 42, x: 54, y: 20 },
  { countryIndex: 42, x: 50, y: 21 },
  { countryIndex: 42, x: 53, y: 22 },

  { countryIndex: 43, x: 48, y: 9 },
  { countryIndex: 43, x: 46, y: 10 },
  { countryIndex: 43, x: 50, y: 8 },
  { countryIndex: 43, x: 47, y: 11 },
  { countryIndex: 43, x: 45, y: 8 },

  { countryIndex: 44, x: 43, y: 12 },
  { countryIndex: 44, x: 43, y: 14 },
  { countryIndex: 44, x: 42, y: 11 },

  { countryIndex: 45, x: 16, y: 13 },

  { countryIndex: 46, x: 31, y: 11 },
  { countryIndex: 46, x: 31, y: 12 },
  { countryIndex: 46, x: 32, y: 11 },

  { countryIndex: 47, x: 32, y: 10 },
];

function isLand(x: number, y: number): boolean {
  const lng = x * 6 - 180;
  const lat = 90 - y * 6;

  if (lat > 15 && lat < 75 && lng > -140 && lng < -55) return true;
  if (lat > 7 && lat < 22 && lng > -92 && lng < -77) return true;
  if (lat > -56 && lat < 15 && lng > -82 && lng < -34) return true;
  if (lat > 36 && lat < 72 && lng > -12 && lng < 45) return true;
  if (lat > 15 && lat < 38 && lng > -18 && lng < 52) return true;
  if (lat > -36 && lat < 20 && lng > -18 && lng < 52) return true;
  if (lat > 12 && lat < 42 && lng > 30 && lng < 63) return true;
  if (lat > 20 && lat < 55 && lng > 60 && lng < 145) return true;
  if (lat > 5 && lat < 35 && lng > 65 && lng < 92) return true;
  if (lat > -45 && lat < -10 && lng > 110 && lng < 155) return true;
  if (lat > 30 && lat < 46 && lng > 125 && lng < 148) return true;

  return false;
}

function dist(x1: number, y1: number, x2: number, y2: number): number {
  return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);
}

export function createWorldImperialism(teamCount: number): ImperialismState {
  const grid: number[][] = [];

  for (let y = 0; y < WORLD_H; y++) {
    const row: number[] = [];
    for (let x = 0; x < WORLD_W; x++) {
      if (!isLand(x, y)) {
        row.push(-1);
        continue;
      }

      let closest = -1;
      let minD = Infinity;
      for (const seed of SEEDS) {
        if (seed.countryIndex >= teamCount) continue;
        const d = dist(x, y, seed.x, seed.y);
        if (d < minD) {
          minD = d;
          closest = seed.countryIndex;
        }
      }

      if (minD > MAX_DIST) {
        row.push(-1);
      } else {
        row.push(closest);
      }
    }
    grid.push(row);
  }

  const presentTeams = new Set<number>();
  for (const row of grid) {
    for (const cell of row) {
      if (cell >= 0) presentTeams.add(cell);
    }
  }

  return {
    grid,
    gridWidth: WORLD_W,
    gridHeight: WORLD_H,
    aliveTeams: Array.from(presentTeams).sort((a, b) => a - b),
    currentAttacker: null,
    currentDefender: null,
    attackDirection: null,
    isMatchActive: false,
    isComplete: false,
    champion: null,
    turnLog: [],
    mode: "world",
  };
}

export function getWorldNeighbors(grid: number[][], team: number): number[] {
  const neighbors = new Set<number>();
  const h = grid.length;
  const w = grid[0].length;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (grid[y][x] !== team) continue;
      for (const [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]]) {
        const nx = x + dx;
        const ny = y + dy;
        if (ny >= 0 && ny < h && nx >= 0 && nx < w) {
          const n = grid[ny][nx];
          if (n !== team && n !== -1) {
            neighbors.add(n);
          }
        }
      }
    }
  }

  return [...neighbors];
}
