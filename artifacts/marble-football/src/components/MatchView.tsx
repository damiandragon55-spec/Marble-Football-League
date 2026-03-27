import { useRef, useEffect, useCallback, useState } from "react";
import type { MatchState, GoalClip, ReplayFrame, ReplayMarbleInfo } from "@/game/types";
import type { TeamDef } from "@/game/constants";
import { MATCH_DURATION } from "@/game/constants";
import { createInitialState, stepPhysics } from "@/game/physics";
import GameCanvas from "./GameCanvas";

interface MatchViewProps {
  team1Index: number;
  team2Index: number;
  teams: TeamDef[];
  homeTeamIndex: number;
  allowGoldenGoal: boolean;
  goldenGoalFromStart: boolean;
  legLabel: string | null;
  aggregateScores: [number, number] | null;
  matchDuration?: number;
  legTimeOffset?: number;
  onLegEnd: (scores: [number, number], goalEvents: { teamIndex: number; marbleIndex: number; matchSecond: number }[], goalClips: GoalClip[]) => void;
}

function captureFrame(state: MatchState): ReplayFrame {
  const positions: number[] = [];
  for (const m of state.marbles) {
    positions.push(m.pos.x, m.pos.y);
  }
  positions.push(state.ball.pos.x, state.ball.pos.y);
  return {
    positions,
    scores: [state.scores[0], state.scores[1]],
    goalAnimation: state.goalAnimation,
    lastGoalTeam: state.lastGoalTeam,
  };
}

function extractClips(
  allFrames: ReplayFrame[],
  goalFrameIndices: number[],
  goalEvents: import("@/game/types").GoalEvent[],
  marbleInfo: ReplayMarbleInfo[],
  ballRadius: number,
): GoalClip[] {
  return goalEvents.map((ge, i) => {
    const goalFrame = goalFrameIndices[i] ?? 0;
    const start = Math.max(0, goalFrame - 150);
    const end = Math.min(allFrames.length, goalFrame + 150);
    return {
      marbleInfo,
      ballRadius,
      frames: allFrames.slice(start, end),
      teamIndex: ge.teamIndex,
      marbleIndex: ge.marbleIndex,
      matchSecond: ge.matchSecond,
      isOwnGoal: ge.isOwnGoal,
      ogScorerIndex: ge.ogScorerIndex,
    };
  });
}

export default function MatchView({
  team1Index,
  team2Index,
  teams,
  homeTeamIndex,
  allowGoldenGoal,
  goldenGoalFromStart,
  legLabel,
  aggregateScores,
  matchDuration: matchDurationProp,
  legTimeOffset = 0,
  onLegEnd,
}: MatchViewProps) {
  const duration = matchDurationProp ?? MATCH_DURATION;
  const [matchState, setMatchState] = useState<MatchState>(() => createInitialState(homeTeamIndex));
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const frameRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const [started, setStarted] = useState(false);
  const endedRef = useRef(false);

  const allFramesRef = useRef<ReplayFrame[]>([]);
  const goalFrameIndicesRef = useRef<number[]>([]);
  const prevGoalCountRef = useRef(0);
  const marbleInfoRef = useRef<ReplayMarbleInfo[]>([]);

  const startMatch = useCallback(() => {
    const initial = createInitialState(homeTeamIndex);
    initial.isRunning = true;

    if (goldenGoalFromStart) {
      initial.timeLeft = 0;
      initial.matchDuration = duration;
      initial.isGoldenGoal = true;
    } else {
      initial.timeLeft = duration;
      initial.matchDuration = duration;
    }

    allFramesRef.current = [];
    goalFrameIndicesRef.current = [];
    prevGoalCountRef.current = 0;
    marbleInfoRef.current = initial.marbles.map(m => ({
      teamIndex: m.teamIndex,
      isGoalkeeper: m.isGoalkeeper,
      radius: m.radius,
    }));

    setMatchState(initial);
    setStarted(true);
    endedRef.current = false;
    startTimeRef.current = Date.now();

    if (!goldenGoalFromStart) {
      timerRef.current = setInterval(() => {
        const elapsed = (Date.now() - startTimeRef.current) / 1000;
        const remaining = Math.max(0, duration - elapsed);

        setMatchState((prev) => {
          if (prev.isFinished) return prev;
          if (remaining <= 0 && !prev.isGoldenGoal) {
            if (prev.scores[0] !== prev.scores[1]) {
              return {
                ...prev,
                timeLeft: 0,
                isFinished: true,
                isRunning: false,
                winner: prev.scores[0] > prev.scores[1] ? 0 : 1,
              };
            }
            if (allowGoldenGoal) {
              return { ...prev, timeLeft: 0, isGoldenGoal: true };
            }
            return {
              ...prev,
              timeLeft: 0,
              isFinished: true,
              isRunning: false,
              winner: null,
            };
          }
          return { ...prev, timeLeft: remaining };
        });
      }, 100);
    }
  }, [homeTeamIndex, allowGoldenGoal, goldenGoalFromStart]);

  useEffect(() => {
    if (!started) return;

    const loop = () => {
      setMatchState((prev) => {
        if (prev.isFinished) return prev;
        const next = { ...stepPhysics(prev, homeTeamIndex) };

        const frame = captureFrame(next);
        allFramesRef.current.push(frame);

        if (next.goalEvents.length > prevGoalCountRef.current) {
          goalFrameIndicesRef.current.push(allFramesRef.current.length - 1);
          prevGoalCountRef.current = next.goalEvents.length;
        }

        return next;
      });
      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [started, homeTeamIndex]);

  useEffect(() => {
    if (!matchState.isFinished || endedRef.current) return;
    endedRef.current = true;
    if (timerRef.current) clearInterval(timerRef.current);
    const timeout = setTimeout(() => {
      const clips = extractClips(
        allFramesRef.current,
        goalFrameIndicesRef.current,
        matchState.goalEvents,
        marbleInfoRef.current,
        matchState.ball.radius,
      );
      onLegEnd([matchState.scores[0], matchState.scores[1]], matchState.goalEvents, clips);
    }, 2500);
    return () => clearTimeout(timeout);
  }, [matchState.isFinished, matchState.scores, onLegEnd]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const t1 = teams[team1Index];
  const t2 = teams[team2Index];
  const timeDisplay = Math.ceil(matchState.timeLeft);
  const minutes = Math.floor(timeDisplay / 60);
  const seconds = timeDisplay % 60;

  const liveAgg: [number, number] | null = aggregateScores
    ? [aggregateScores[0] + matchState.scores[0], aggregateScores[1] + matchState.scores[1]]
    : legLabel
    ? [matchState.scores[0], matchState.scores[1]]
    : null;

  const team1Goals = matchState.goalEvents.filter((e) => e.teamIndex === 0);
  const team2Goals = matchState.goalEvents.filter((e) => e.teamIndex === 1);

  const getGoalScorerName = (teamIdx: number, g: import("@/game/types").GoalEvent): string => {
    const team = teamIdx === 0 ? t1 : t2;
    if (g.isOwnGoal) {
      const otherTeam = teamIdx === 0 ? t2 : t1;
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
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      {legLabel && (
        <div className="text-center mb-2">
          <span className="text-sm font-semibold px-3 py-1 rounded-full bg-gray-800 text-gray-300 border border-gray-700">
            {legLabel}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {t1.flag ? (
            <span className="text-2xl flex-shrink-0">{t1.flag}</span>
          ) : (
            <div
              className="w-8 h-8 rounded-full shadow-lg flex-shrink-0"
              style={{ backgroundColor: t1.fill, border: `2px solid ${t1.stroke}` }}
            />
          )}
          <div className="min-w-0">
            <div>
              <span className="text-xl font-bold text-white">{t1.name}</span>
              {homeTeamIndex === 0 && (
                <span className="ml-2 text-xs text-yellow-400">(H)</span>
              )}
            </div>
            {team1Goals.length > 0 && (
              <div className="mt-0.5">
                {team1Goals.map((g, i) => (
                  <div key={i} className="text-xs text-gray-400 leading-tight">
                    {getGoalScorerName(0, g)} {g.matchSecond + legTimeOffset}'
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="text-center flex-shrink-0 px-4">
          <div className="text-5xl font-mono font-bold text-white">
            {matchState.scores[0]} - {matchState.scores[1]}
          </div>
          {liveAgg && (
            <div className="text-sm font-mono text-cyan-400 mt-0.5">
              Agg: {liveAgg[0]} - {liveAgg[1]}
            </div>
          )}
          <div className={`text-lg font-mono mt-1 ${matchState.isGoldenGoal ? "text-yellow-400 animate-pulse" : "text-gray-300"}`}>
            {matchState.isGoldenGoal
              ? "GOLDEN GOAL"
              : matchState.isFinished
              ? (matchState.winner === null ? "DRAW" : "FULL TIME")
              : `${minutes}:${seconds.toString().padStart(2, "0")}`}
          </div>
        </div>

        <div className="flex items-center gap-3 min-w-0 flex-1 justify-end">
          <div className="min-w-0 text-right">
            <div>
              {homeTeamIndex === 1 && (
                <span className="mr-2 text-xs text-yellow-400">(H)</span>
              )}
              <span className="text-xl font-bold text-white">{t2.name}</span>
            </div>
            {team2Goals.length > 0 && (
              <div className="mt-0.5">
                {team2Goals.map((g, i) => (
                  <div key={i} className="text-xs text-gray-400 leading-tight">
                    {getGoalScorerName(1, g)} {g.matchSecond + legTimeOffset}'
                  </div>
                ))}
              </div>
            )}
          </div>
          {t2.flag ? (
            <span className="text-2xl flex-shrink-0">{t2.flag}</span>
          ) : (
            <div
              className="w-8 h-8 rounded-full shadow-lg flex-shrink-0"
              style={{ backgroundColor: t2.fill, border: `2px solid ${t2.stroke}` }}
            />
          )}
        </div>
      </div>

      <GameCanvas matchState={matchState} team1Index={team1Index} team2Index={team2Index} teams={teams} />

      {started && !matchState.isFinished && (
        <div className="flex justify-between items-center mt-2 px-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: t1.fill, border: `1px solid ${t1.stroke}` }}
            />
            <span className="text-xs text-gray-500">Possession:</span>
            <span className={`text-xs font-semibold ${matchState.lastTouchTeamIndex === 0 ? "text-white" : "text-gray-500"}`}>
              {matchState.lastTouchByTeam[0] !== null && t1.players
                ? t1.players[matchState.lastTouchByTeam[0]]
                : "—"}
            </span>
          </div>
          <div className="flex items-center gap-2 min-w-0 flex-1 justify-end">
            <span className={`text-xs font-semibold ${matchState.lastTouchTeamIndex === 1 ? "text-white" : "text-gray-500"}`}>
              {matchState.lastTouchByTeam[1] !== null && t2.players
                ? t2.players[matchState.lastTouchByTeam[1]]
                : "—"}
            </span>
            <span className="text-xs text-gray-500">:Possession</span>
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: t2.fill, border: `1px solid ${t2.stroke}` }}
            />
          </div>
        </div>
      )}

      {!started && (
        <div className="text-center mt-4">
          <button
            onClick={startMatch}
            className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-lg transition-colors shadow-lg"
          >
            Kick Off!
          </button>
        </div>
      )}

      {matchState.isFinished && (
        <div className="text-center mt-4 animate-in fade-in duration-500">
          {matchState.winner !== null ? (
            <div className="text-2xl font-bold">
              {teams[matchState.winner === 0 ? team1Index : team2Index].flag && (
                <span className="mr-2">{teams[matchState.winner === 0 ? team1Index : team2Index].flag}</span>
              )}
              <span style={{ color: teams[matchState.winner === 0 ? team1Index : team2Index].fill }}>
                {teams[matchState.winner === 0 ? team1Index : team2Index].name}
              </span>{" "}
              <span className="text-white">wins{legLabel ? " this leg!" : "!"}</span>
            </div>
          ) : (
            <div className="text-2xl font-bold text-gray-300">
              Draw!
            </div>
          )}
        </div>
      )}
    </div>
  );
}
