import { useState, useEffect, useRef, useCallback } from "react";
import type { TurnLogEntry } from "@/game/imperialism";
import type { GoalClip, GoalEvent } from "@/game/types";
import type { TeamDef } from "@/game/constants";
import {
  FIELD_WIDTH,
  FIELD_HEIGHT,
  GOAL_WIDTH,
  GOAL_HEIGHT,
} from "@/game/constants";
import { getFlagCanvas, getDesignCanvas, drawCircularFlag, drawFootball } from "@/game/flagLoader";

export interface HighlightReelData {
  team1Index: number;
  team2Index: number;
  score: [number, number];
  winner: number;
  goalClips?: GoalClip[];
  goalEvents: GoalEvent[];
}

interface HighlightReelProps {
  entry: TurnLogEntry | HighlightReelData;
  teams: TeamDef[];
  onClose: () => void;
}

function drawReplayFrame(
  ctx: CanvasRenderingContext2D,
  scale: number,
  clip: GoalClip,
  frameIdx: number,
  teams: [TeamDef, TeamDef],
) {
  const frame = clip.frames[frameIdx];
  if (!frame) return;

  ctx.save();
  ctx.scale(scale, scale);

  ctx.fillStyle = "#2d8a4e";
  ctx.fillRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT);

  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(FIELD_WIDTH / 2, 0);
  ctx.lineTo(FIELD_WIDTH / 2, FIELD_HEIGHT);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(FIELD_WIDTH / 2, FIELD_HEIGHT / 2, 60, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.lineWidth = 2;
  ctx.strokeRect(GOAL_WIDTH, 0, FIELD_WIDTH - GOAL_WIDTH * 2, FIELD_HEIGHT);
  const penaltyWidth = 120;
  const penaltyHeight = 250;
  const penaltyY = (FIELD_HEIGHT - penaltyHeight) / 2;
  ctx.strokeRect(GOAL_WIDTH, penaltyY, penaltyWidth, penaltyHeight);
  ctx.strokeRect(FIELD_WIDTH - GOAL_WIDTH - penaltyWidth, penaltyY, penaltyWidth, penaltyHeight);

  const goalYTop = (FIELD_HEIGHT - GOAL_HEIGHT) / 2;
  const goalFlash = frame.goalAnimation > 0 ? Math.sin(frame.goalAnimation * 0.3) * 0.3 + 0.7 : 0;

  ctx.fillStyle = frame.lastGoalTeam === 1 && frame.goalAnimation > 0
    ? `rgba(255,255,100,${goalFlash})`
    : "rgba(255,255,255,0.15)";
  ctx.fillRect(0, goalYTop, GOAL_WIDTH, GOAL_HEIGHT);
  ctx.strokeStyle = "white";
  ctx.lineWidth = 3;
  ctx.strokeRect(0, goalYTop, GOAL_WIDTH, GOAL_HEIGHT);

  ctx.fillStyle = frame.lastGoalTeam === 0 && frame.goalAnimation > 0
    ? `rgba(255,255,100,${goalFlash})`
    : "rgba(255,255,255,0.15)";
  ctx.fillRect(FIELD_WIDTH - GOAL_WIDTH, goalYTop, GOAL_WIDTH, GOAL_HEIGHT);
  ctx.strokeStyle = "white";
  ctx.lineWidth = 3;
  ctx.strokeRect(FIELD_WIDTH - GOAL_WIDTH, goalYTop, GOAL_WIDTH, GOAL_HEIGHT);

  for (let m = 0; m < clip.marbleInfo.length; m++) {
    const info = clip.marbleInfo[m];
    const x = frame.positions[m * 2];
    const y = frame.positions[m * 2 + 1];
    const r = info.radius;
    const team = teams[info.teamIndex];
    const flagCnv = team.countryCode ? getFlagCanvas(team.countryCode) : null;
    const designCnv = team.designId ? getDesignCanvas(team.designId) : null;
    const circCnv = flagCnv || designCnv;

    if (circCnv) {
      drawCircularFlag(ctx, circCnv, x, y, r);
      if (info.isGoalkeeper) {
        ctx.beginPath();
        ctx.arc(x, y, r + 3, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.95)";
        ctx.font = "bold 6px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("GK", x, y);
      }
    } else {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      const gradient = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
      gradient.addColorStop(0, "rgba(255,255,255,0.6)");
      gradient.addColorStop(0.4, team.fill);
      gradient.addColorStop(1, team.stroke);
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.strokeStyle = team.stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (info.isGoalkeeper) {
        ctx.beginPath();
        ctx.arc(x, y, r + 3, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255,255,255,0.7)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      if (team.label || team.flag) {
        ctx.fillStyle = "rgba(255,255,255,0.95)";
        ctx.font = `bold ${info.isGoalkeeper ? 7 : 6}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const txt = info.isGoalkeeper ? "GK" : (team.label || "");
        if (txt) ctx.fillText(txt, x, y);
      } else if (info.isGoalkeeper) {
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.font = "bold 7px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("GK", x, y);
      }
    }
  }

  const ballIdx = clip.marbleInfo.length * 2;
  const bx = frame.positions[ballIdx];
  const by = frame.positions[ballIdx + 1];
  const br = clip.ballRadius;

  drawFootball(ctx, bx, by, br);

  if (frame.goalAnimation > 0 && frame.lastGoalTeam !== null) {
    const alpha = frame.goalAnimation / 60;
    ctx.fillStyle = `rgba(255,255,255,${alpha * 0.3})`;
    ctx.font = `bold ${48 + (1 - alpha) * 20}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("GOAL!", FIELD_WIDTH / 2, FIELD_HEIGHT / 2);
  }

  ctx.restore();
}

export default function HighlightReel({ entry, teams, onClose }: HighlightReelProps) {
  const [currentClipIdx, setCurrentClipIdx] = useState(0);
  const [phase, setPhase] = useState<"title" | "playing" | "transition" | "done">("title");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const frameIdxRef = useRef(0);
  const rafRef = useRef<number>(0);

  const clips = entry.goalClips;
  const team1 = teams[entry.team1Index];
  const team2 = teams[entry.team2Index];
  const teamDefs: [TeamDef, TeamDef] = [team1, team2];

  const getGoalScorerLabel = useCallback((g: import("@/game/types").GoalEvent): string => {
    const team = g.teamIndex === 0 ? team1 : team2;
    if (g.isOwnGoal) {
      const otherTeam = g.teamIndex === 0 ? team2 : team1;
      const ogIdx = g.ogScorerIndex ?? -1;
      const name = otherTeam.players && ogIdx >= 0 && ogIdx < otherTeam.players.length
        ? otherTeam.players[ogIdx]
        : "Unknown";
      return `${name} [OG]`;
    }
    if (team.players && g.marbleIndex >= 0 && g.marbleIndex < team.players.length) {
      return team.players[g.marbleIndex];
    }
    return "Unknown";
  }, [team1, team2]);

  useEffect(() => {
    if (!clips || clips.length === 0) {
      setPhase("done");
      return;
    }
    const t = setTimeout(() => setPhase("playing"), 1500);
    return () => clearTimeout(t);
  }, [clips]);

  useEffect(() => {
    if (phase !== "playing") return;
    if (!clips || currentClipIdx >= clips.length) {
      setPhase("done");
      return;
    }

    const clip = clips[currentClipIdx];
    frameIdxRef.current = 0;

    const playFrame = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const rect = container.getBoundingClientRect();
      const scaleX = rect.width / FIELD_WIDTH;
      const scaleY = rect.height / FIELD_HEIGHT;
      const scale = Math.min(scaleX, scaleY);

      const canvasW = FIELD_WIDTH * scale;
      const canvasH = FIELD_HEIGHT * scale;
      const dpr = window.devicePixelRatio || 1;

      canvas.width = canvasW * dpr;
      canvas.height = canvasH * dpr;
      canvas.style.width = `${canvasW}px`;
      canvas.style.height = `${canvasH}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvasW, canvasH);

      drawReplayFrame(ctx, scale, clip, frameIdxRef.current, teamDefs);

      frameIdxRef.current++;

      if (frameIdxRef.current < clip.frames.length) {
        rafRef.current = requestAnimationFrame(playFrame);
      } else {
        setTimeout(() => {
          if (currentClipIdx + 1 < clips.length) {
            setPhase("transition");
          } else {
            setPhase("done");
          }
        }, 500);
      }
    };

    rafRef.current = requestAnimationFrame(playFrame);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, currentClipIdx, clips]);

  useEffect(() => {
    if (phase !== "transition") return;
    const t = setTimeout(() => {
      setCurrentClipIdx(prev => prev + 1);
      setPhase("playing");
    }, 1500);
    return () => clearTimeout(t);
  }, [phase]);

  const currentGoal = clips && clips[currentClipIdx];
  const sortedGoals = entry.goalEvents
    .slice()
    .sort((a, b) => a.matchSecond - b.matchSecond);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-gray-900 border border-gray-700 rounded-2xl p-4 max-w-2xl w-full mx-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-white">
            Match Highlights
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-xl leading-none px-2"
          >
            ✕
          </button>
        </div>

        <div className="flex items-center justify-between mb-3 px-2">
          <div className="flex items-center gap-2 flex-1">
            {team1.flag ? (
              <span className="text-xl">{team1.flag}</span>
            ) : (
              <div
                className="w-6 h-6 rounded-full"
                style={{ backgroundColor: team1.fill, border: `2px solid ${team1.stroke}` }}
              />
            )}
            <span className="font-bold text-white text-sm">{team1.name}</span>
          </div>
          <div className="text-center px-4">
            <div className="text-2xl font-mono font-bold text-white">
              {entry.score[0]} - {entry.score[1]}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-1 justify-end">
            <span className="font-bold text-white text-sm">{team2.name}</span>
            {team2.flag ? (
              <span className="text-xl">{team2.flag}</span>
            ) : (
              <div
                className="w-6 h-6 rounded-full"
                style={{ backgroundColor: team2.fill, border: `2px solid ${team2.stroke}` }}
              />
            )}
          </div>
        </div>

        {phase === "title" && (
          <div className="flex items-center justify-center py-16 animate-pulse">
            <span className="text-2xl font-bold text-cyan-400">Loading highlights...</span>
          </div>
        )}

        {(phase === "playing" || phase === "transition") && currentGoal && (
          <>
            <div className="text-center mb-2">
              <span className="text-sm font-semibold px-3 py-1 rounded-full bg-gray-800 text-yellow-400 border border-gray-700">
                ⚽ Goal {currentClipIdx + 1} of {clips.length} — {getGoalScorerLabel(currentGoal)} {currentGoal.matchSecond}'
              </span>
            </div>
            <div
              ref={containerRef}
              className="w-full"
              style={{ aspectRatio: `${FIELD_WIDTH}/${FIELD_HEIGHT}` }}
            >
              <canvas ref={canvasRef} className="rounded-lg shadow-xl" />
            </div>
            {phase === "transition" && (
              <div className="text-center mt-2 animate-pulse text-gray-400 text-sm">
                Next goal...
              </div>
            )}
          </>
        )}

        {phase === "done" && (
          <div className="py-6">
            {clips && clips.length > 0 ? (
              <div className="space-y-1 max-h-48 overflow-y-auto mb-4">
                {sortedGoals.map((g, i) => {
                  const team = g.teamIndex === 0 ? team1 : team2;
                  return (
                    <div key={i} className="flex items-center gap-2 text-sm px-3 py-1.5 rounded bg-gray-800/50">
                      <span className="text-yellow-400">⚽</span>
                      <span className="font-semibold" style={{ color: team.fill }}>
                        {getGoalScorerLabel(g)}
                      </span>
                      <span className="text-gray-500 font-mono text-xs">{g.matchSecond}'</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center text-gray-500 text-sm mb-4">
                No goals were scored in this match
              </div>
            )}
            <div className="text-center">
              <div className="text-lg font-bold mb-3">
                {teams[entry.winner].flag && <span className="mr-2">{teams[entry.winner].flag}</span>}
                <span style={{ color: teams[entry.winner].fill }}>{teams[entry.winner].name}</span>
                <span className="text-white"> wins!</span>
              </div>
              {clips && clips.length > 0 && (
                <button
                  onClick={() => {
                    setCurrentClipIdx(0);
                    setPhase("title");
                    setTimeout(() => setPhase("playing"), 1500);
                  }}
                  className="px-4 py-2 text-sm bg-cyan-700 hover:bg-cyan-600 text-white rounded-lg transition-colors mr-2"
                >
                  Replay All
                </button>
              )}
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
