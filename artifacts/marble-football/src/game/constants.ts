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

export const TEAM_COLORS: TeamColor[] = [
  { name: "Red", fill: "#EF4444", stroke: "#B91C1C" },
  { name: "Blue", fill: "#3B82F6", stroke: "#1D4ED8" },
  { name: "Green", fill: "#22C55E", stroke: "#15803D" },
  { name: "Yellow", fill: "#EAB308", stroke: "#A16207" },
  { name: "Purple", fill: "#A855F7", stroke: "#7E22CE" },
  { name: "Orange", fill: "#F97316", stroke: "#C2410C" },
  { name: "Pink", fill: "#EC4899", stroke: "#BE185D" },
  { name: "Cyan", fill: "#06B6D4", stroke: "#0E7490" },
  { name: "Lime", fill: "#84CC16", stroke: "#4D7C0F" },
  { name: "Indigo", fill: "#6366F1", stroke: "#4338CA" },
  { name: "Teal", fill: "#14B8A6", stroke: "#0F766E" },
  { name: "Rose", fill: "#F43F5E", stroke: "#BE123C" },
  { name: "Amber", fill: "#F59E0B", stroke: "#B45309" },
  { name: "Violet", fill: "#8B5CF6", stroke: "#6D28D9" },
  { name: "Sky", fill: "#0EA5E9", stroke: "#0369A1" },
  { name: "Emerald", fill: "#10B981", stroke: "#047857" },
];
