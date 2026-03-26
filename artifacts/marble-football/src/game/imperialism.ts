import type { GoalClip } from "./types";
import { getWorldNeighbors } from "./worldMapData";

export interface TurnLogGoalEvent {
  teamIndex: number;
  marbleIndex: number;
  matchSecond: number;
  isOwnGoal?: boolean;
  ogScorerIndex?: number;
}

export interface TurnLogEntry {
  attacker: number;
  defender: number;
  direction: string;
  winner: number;
  score: [number, number];
  team1Index: number;
  team2Index: number;
  goalEvents: TurnLogGoalEvent[];
  goalClips: GoalClip[];
}

export interface ImperialismState {
  grid: number[][];
  gridWidth: number;
  gridHeight: number;
  aliveTeams: number[];
  currentAttacker: number | null;
  currentDefender: number | null;
  attackDirection: string | null;
  isMatchActive: boolean;
  isComplete: boolean;
  champion: number | null;
  turnLog: TurnLogEntry[];
  mode: "grid" | "world";
}

const GRID_W = 12;
const GRID_H = 12;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createImperialism(teamCount: number = 24): ImperialismState {
  const seeds: { x: number; y: number }[] = [];
  const used = new Set<string>();

  const shuffled = shuffle(
    Array.from({ length: GRID_W * GRID_H }, (_, i) => ({
      x: i % GRID_W,
      y: Math.floor(i / GRID_W),
    }))
  );

  for (const cell of shuffled) {
    if (seeds.length >= teamCount) break;
    const key = `${cell.x},${cell.y}`;
    const tooClose = seeds.some(
      (s) => Math.abs(s.x - cell.x) <= 1 && Math.abs(s.y - cell.y) <= 1
    );
    if (!tooClose && !used.has(key)) {
      seeds.push(cell);
      used.add(key);
    }
  }

  while (seeds.length < teamCount) {
    const cell = shuffled.find(
      (c) => !seeds.some((s) => s.x === c.x && s.y === c.y)
    );
    if (cell) seeds.push(cell);
    else break;
  }

  const grid: number[][] = [];
  for (let y = 0; y < GRID_H; y++) {
    const row: number[] = [];
    for (let x = 0; x < GRID_W; x++) {
      let closest = 0;
      let minDist = Infinity;
      for (let t = 0; t < seeds.length; t++) {
        const d = Math.abs(seeds[t].x - x) + Math.abs(seeds[t].y - y);
        if (d < minDist) {
          minDist = d;
          closest = t;
        }
      }
      row.push(closest);
    }
    grid.push(row);
  }

  return {
    grid,
    gridWidth: GRID_W,
    gridHeight: GRID_H,
    aliveTeams: Array.from({ length: teamCount }, (_, i) => i),
    currentAttacker: null,
    currentDefender: null,
    attackDirection: null,
    isMatchActive: false,
    isComplete: false,
    champion: null,
    turnLog: [],
    mode: "grid",
  };
}

type Direction = "up" | "down" | "left" | "right";

const DIRECTIONS: Direction[] = ["up", "down", "left", "right"];

function getTeamCells(grid: number[][], team: number): { x: number; y: number }[] {
  const cells: { x: number; y: number }[] = [];
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === team) cells.push({ x, y });
    }
  }
  return cells;
}

function getNeighborInDirection(
  grid: number[][],
  cells: { x: number; y: number }[],
  dir: Direction,
  attackerTeam: number
): number | null {
  const h = grid.length;
  const w = grid[0].length;

  const deltas: Record<Direction, { dx: number; dy: number }> = {
    up: { dx: 0, dy: -1 },
    down: { dx: 0, dy: 1 },
    left: { dx: -1, dy: 0 },
    right: { dx: 1, dy: 0 },
  };

  const { dx, dy } = deltas[dir];

  for (const cell of cells) {
    let cx = cell.x + dx;
    let cy = cell.y + dy;
    while (cx >= 0 && cx < w && cy >= 0 && cy < h) {
      const occupant = grid[cy][cx];
      if (occupant !== attackerTeam && occupant !== -1) {
        return occupant;
      }
      cx += dx;
      cy += dy;
    }
  }

  return null;
}

export function pickNextTurn(state: ImperialismState): ImperialismState {
  if (state.aliveTeams.length <= 1) {
    return {
      ...state,
      isComplete: true,
      champion: state.aliveTeams[0] ?? null,
    };
  }

  const attacker =
    state.aliveTeams[Math.floor(Math.random() * state.aliveTeams.length)];

  if (state.mode === "world") {
    const neighbors = getWorldNeighbors(state.grid, attacker)
      .filter((n) => state.aliveTeams.includes(n));

    if (neighbors.length === 0) {
      const others = state.aliveTeams.filter((t) => t !== attacker);
      if (others.length === 0) {
        return { ...state, isComplete: true, champion: attacker };
      }
      const defender = others[Math.floor(Math.random() * others.length)];
      return {
        ...state,
        currentAttacker: attacker,
        currentDefender: defender,
        attackDirection: "⚔️",
        isMatchActive: false,
      };
    }

    const defender = neighbors[Math.floor(Math.random() * neighbors.length)];
    return {
      ...state,
      currentAttacker: attacker,
      currentDefender: defender,
      attackDirection: "⚔️",
      isMatchActive: false,
    };
  }

  const cells = getTeamCells(state.grid, attacker);
  const shuffledDirs = shuffle([...DIRECTIONS]);

  for (const dir of shuffledDirs) {
    const defender = getNeighborInDirection(state.grid, cells, dir, attacker);
    if (defender !== null && defender !== attacker) {
      return {
        ...state,
        currentAttacker: attacker,
        currentDefender: defender,
        attackDirection: dir,
        isMatchActive: false,
      };
    }
  }

  return pickNextTurn(state);
}

export function resolveMatch(
  state: ImperialismState,
  winner: number,
  matchData?: { score: [number, number]; team1Index: number; team2Index: number; goalEvents: TurnLogGoalEvent[]; goalClips: GoalClip[] }
): ImperialismState {
  const attacker = state.currentAttacker!;
  const defender = state.currentDefender!;
  const loser = winner === attacker ? defender : attacker;

  const newGrid = state.grid.map((row) =>
    row.map((cell) => (cell === loser ? winner : cell))
  );

  const newAlive = state.aliveTeams.filter((t) => t !== loser);

  const entry: TurnLogEntry = {
    attacker,
    defender,
    direction: state.attackDirection!,
    winner,
    score: matchData?.score ?? [0, 0],
    team1Index: matchData?.team1Index ?? defender,
    team2Index: matchData?.team2Index ?? attacker,
    goalEvents: matchData?.goalEvents ?? [],
    goalClips: matchData?.goalClips ?? [],
  };

  const newState: ImperialismState = {
    ...state,
    grid: newGrid,
    aliveTeams: newAlive,
    currentAttacker: null,
    currentDefender: null,
    attackDirection: null,
    isMatchActive: false,
    turnLog: [...state.turnLog, entry],
  };

  if (newAlive.length <= 1) {
    return {
      ...newState,
      isComplete: true,
      champion: newAlive[0] ?? null,
    };
  }

  return newState;
}
