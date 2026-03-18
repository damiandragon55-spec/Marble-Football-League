import type { TeamColor } from "./types";

export const FIELD_WIDTH = 900;
export const FIELD_HEIGHT = 500;
export const GOAL_WIDTH = 12;
export const GOAL_HEIGHT = 140;
export const MARBLE_RADIUS = 10;
export const BALL_RADIUS = 12;
export const MARBLES_PER_TEAM = 11;
export const MATCH_DURATION = 90;
export const FRICTION = 0.992;
export const BALL_FRICTION = 0.995;
export const MARBLE_SPEED = 2.5;
export const KICK_FORCE = 6;
export const WALL_BOUNCE = 1.0;
export const MARBLE_BOUNCE = 1.0;
export const BALL_MARBLE_BOUNCE = 1.0;
export const GOAL_FLASH_DURATION = 60;

export type TeamMode = "marbles" | "countries" | "champions";

export interface TeamDef {
  name: string;
  fill: string;
  stroke: string;
  label?: string;
  flag?: string;
}

export const MARBLE_TEAMS: TeamDef[] = [
  { name: "Red", fill: "#EF4444", stroke: "#B91C1C" },
  { name: "Blue", fill: "#3B82F6", stroke: "#1D4ED8" },
  { name: "Green", fill: "#22C55E", stroke: "#15803D" },
  { name: "Yellow", fill: "#EAB308", stroke: "#A16207" },
  { name: "Purple", fill: "#A855F7", stroke: "#7E22CE" },
  { name: "Orange", fill: "#F97316", stroke: "#C2410C" },
  { name: "Pink", fill: "#EC4899", stroke: "#BE185D" },
  { name: "Cyan", fill: "#06B6D4", stroke: "#0E7490" },
  { name: "Lime", fill: "#84CC16", stroke: "#4D7C0F" },
  { name: "Grey", fill: "#9CA3AF", stroke: "#6B7280" },
  { name: "Teal", fill: "#14B8A6", stroke: "#0F766E" },
  { name: "White", fill: "#F0F0F0", stroke: "#CCCCCC" },
  { name: "Brown", fill: "#A0522D", stroke: "#6B3410" },
  { name: "Magenta", fill: "#FF00FF", stroke: "#CC00CC" },
  { name: "Sky", fill: "#0EA5E9", stroke: "#0369A1" },
  { name: "Black", fill: "#333333", stroke: "#111111" },
];

export const COUNTRY_TEAMS: TeamDef[] = [
  { name: "Brazil", fill: "#009739", stroke: "#006400", flag: "🇧🇷" },
  { name: "Germany", fill: "#1a1a1a", stroke: "#000000", flag: "🇩🇪" },
  { name: "Argentina", fill: "#6CACE4", stroke: "#4A90D9", flag: "🇦🇷" },
  { name: "France", fill: "#002395", stroke: "#001860", flag: "🇫🇷" },
  { name: "Spain", fill: "#C60B1E", stroke: "#9A0000", flag: "🇪🇸" },
  { name: "England", fill: "#FFFFFF", stroke: "#CCCCCC", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
  { name: "Italy", fill: "#008C45", stroke: "#005C2D", flag: "🇮🇹" },
  { name: "Portugal", fill: "#006600", stroke: "#004400", flag: "🇵🇹" },
  { name: "Netherlands", fill: "#FF6600", stroke: "#CC5200", flag: "🇳🇱" },
  { name: "Belgium", fill: "#ED2939", stroke: "#B81D2C", flag: "🇧🇪" },
  { name: "Croatia", fill: "#FF0000", stroke: "#CC0000", flag: "🇭🇷" },
  { name: "Uruguay", fill: "#5CACEE", stroke: "#3A8FD4", flag: "🇺🇾" },
  { name: "Japan", fill: "#FFFFFF", stroke: "#CCCCCC", flag: "🇯🇵" },
  { name: "Mexico", fill: "#006847", stroke: "#004D33", flag: "🇲🇽" },
  { name: "South Korea", fill: "#FFFFFF", stroke: "#CCCCCC", flag: "🇰🇷" },
  { name: "Nigeria", fill: "#008751", stroke: "#005C36", flag: "🇳🇬" },
];

export const CHAMPIONS_TEAMS: TeamDef[] = [
  { name: "Real Madrid", fill: "#FFFFFF", stroke: "#D4AF37", label: "RMA" },
  { name: "Barcelona", fill: "#A50044", stroke: "#004D98", label: "BAR" },
  { name: "Man City", fill: "#6CABDD", stroke: "#1C2C5B", label: "MCI" },
  { name: "Bayern Munich", fill: "#DC052D", stroke: "#8B0000", label: "BAY" },
  { name: "Liverpool", fill: "#C8102E", stroke: "#8B0000", label: "LIV" },
  { name: "PSG", fill: "#004170", stroke: "#002040", label: "PSG" },
  { name: "Juventus", fill: "#1a1a1a", stroke: "#000000", label: "JUV" },
  { name: "AC Milan", fill: "#FB090B", stroke: "#1A1A1A", label: "ACM" },
  { name: "Inter Milan", fill: "#0068A8", stroke: "#1A1A1A", label: "INT" },
  { name: "Chelsea", fill: "#034694", stroke: "#001F3F", label: "CHE" },
  { name: "Arsenal", fill: "#EF0107", stroke: "#9C1B1F", label: "ARS" },
  { name: "Dortmund", fill: "#FDE100", stroke: "#1A1A1A", label: "BVB" },
  { name: "Atlético", fill: "#CB3524", stroke: "#272E61", label: "ATM" },
  { name: "Ajax", fill: "#FFFFFF", stroke: "#C8102E", label: "AJX" },
  { name: "Benfica", fill: "#FF0000", stroke: "#8B0000", label: "SLB" },
  { name: "Porto", fill: "#003893", stroke: "#001F4E", label: "FCP" },
];

export function getTeams(mode: TeamMode): TeamDef[] {
  switch (mode) {
    case "marbles": return MARBLE_TEAMS;
    case "countries": return COUNTRY_TEAMS;
    case "champions": return CHAMPIONS_TEAMS;
  }
}
