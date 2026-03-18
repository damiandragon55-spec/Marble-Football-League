import { useRef, useEffect, useCallback, useState } from "react";
import type { MatchState } from "@/game/types";
import type { TeamDef } from "@/game/constants";
import { MATCH_DURATION } from "@/game/constants";
import { createInitialState, stepPhysics } from "@/game/physics";
import GameCanvas from "./GameCanvas";

interface MatchViewProps {
  team1Index: number;
  team2Index: number;
  teams: TeamDef[];
  onMatchEnd: (winnerTeamIndex: number) => void;
}

export default function MatchView({ team1Index, team2Index, teams, onMatchEnd }: MatchViewProps) {
  const [matchState, setMatchState] = useState<MatchState>(() => createInitialState());
  const stateRef = useRef(matchState);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const frameRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const [started, setStarted] = useState(false);

  stateRef.current = matchState;

  const startMatch = useCallback(() => {
    const initial = createInitialState();
    initial.isRunning = true;
    initial.timeLeft = MATCH_DURATION;
    setMatchState(initial);
    stateRef.current = initial;
    setStarted(true);
    startTimeRef.current = Date.now();

    timerRef.current = setInterval(() => {
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      const remaining = Math.max(0, MATCH_DURATION - elapsed);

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
          return { ...prev, timeLeft: 0, isGoldenGoal: true };
        }
        return { ...prev, timeLeft: remaining };
      });
    }, 100);
  }, []);

  useEffect(() => {
    if (!started) return;

    const loop = () => {
      setMatchState((prev) => {
        if (prev.isFinished) return prev;
        return { ...stepPhysics(prev) };
      });
      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [started]);

  useEffect(() => {
    if (matchState.isFinished && matchState.winner !== null) {
      if (timerRef.current) clearInterval(timerRef.current);
      const winnerTeam = matchState.winner === 0 ? team1Index : team2Index;
      const timeout = setTimeout(() => onMatchEnd(winnerTeam), 2000);
      return () => clearTimeout(timeout);
    }
  }, [matchState.isFinished, matchState.winner, team1Index, team2Index, onMatchEnd]);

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

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      <div className="flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-3">
          {t1.flag ? (
            <span className="text-2xl">{t1.flag}</span>
          ) : (
            <div
              className="w-8 h-8 rounded-full shadow-lg"
              style={{ backgroundColor: t1.fill, border: `2px solid ${t1.stroke}` }}
            />
          )}
          <span className="text-xl font-bold text-white">{t1.name}</span>
        </div>

        <div className="text-center">
          <div className="text-5xl font-mono font-bold text-white">
            {matchState.scores[0]} - {matchState.scores[1]}
          </div>
          <div className={`text-lg font-mono mt-1 ${matchState.isGoldenGoal ? "text-yellow-400 animate-pulse" : "text-gray-300"}`}>
            {matchState.isGoldenGoal
              ? "GOLDEN GOAL"
              : matchState.isFinished
              ? "FULL TIME"
              : `${minutes}:${seconds.toString().padStart(2, "0")}`}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xl font-bold text-white">{t2.name}</span>
          {t2.flag ? (
            <span className="text-2xl">{t2.flag}</span>
          ) : (
            <div
              className="w-8 h-8 rounded-full shadow-lg"
              style={{ backgroundColor: t2.fill, border: `2px solid ${t2.stroke}` }}
            />
          )}
        </div>
      </div>

      <GameCanvas matchState={matchState} team1Index={team1Index} team2Index={team2Index} teams={teams} />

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

      {matchState.isFinished && matchState.winner !== null && (
        <div className="text-center mt-4 animate-in fade-in duration-500">
          <div className="text-2xl font-bold">
            {teams[matchState.winner === 0 ? team1Index : team2Index].flag && (
              <span className="mr-2">{teams[matchState.winner === 0 ? team1Index : team2Index].flag}</span>
            )}
            <span style={{ color: teams[matchState.winner === 0 ? team1Index : team2Index].fill }}>
              {teams[matchState.winner === 0 ? team1Index : team2Index].name}
            </span>{" "}
            <span className="text-white">wins!</span>
          </div>
        </div>
      )}
    </div>
  );
}
