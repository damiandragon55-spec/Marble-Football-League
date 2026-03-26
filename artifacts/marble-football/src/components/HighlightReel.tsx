import { useState, useEffect, useRef } from "react";
import type { TurnLogEntry } from "@/game/imperialism";
import type { TeamDef } from "@/game/constants";

interface HighlightReelProps {
  entry: TurnLogEntry;
  teams: TeamDef[];
  onClose: () => void;
}

export default function HighlightReel({ entry, teams, onClose }: HighlightReelProps) {
  const [visibleGoals, setVisibleGoals] = useState(0);
  const [runningScore, setRunningScore] = useState<[number, number]>([0, 0]);
  const [phase, setPhase] = useState<"intro" | "goals" | "result">("intro");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const team1 = teams[entry.team1Index];
  const team2 = teams[entry.team2Index];
  const sortedGoals = [...entry.goalEvents].sort((a, b) => a.matchSecond - b.matchSecond);

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      if (sortedGoals.length === 0) {
        setPhase("result");
      } else {
        setPhase("goals");
      }
    }, 1200);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  useEffect(() => {
    if (phase !== "goals") return;

    if (visibleGoals >= sortedGoals.length) {
      timerRef.current = setTimeout(() => setPhase("result"), 1000);
      return () => { if (timerRef.current) clearTimeout(timerRef.current); };
    }

    timerRef.current = setTimeout(() => {
      const goal = sortedGoals[visibleGoals];
      setRunningScore((prev) => {
        const next: [number, number] = [...prev];
        next[goal.teamIndex] += 1;
        return next;
      });
      setVisibleGoals((n) => n + 1);
    }, 1500);

    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [phase, visibleGoals, sortedGoals.length]);

  const getGoalScorerName = (teamIdx: number, marbleIdx: number): string => {
    const team = teamIdx === 0 ? team1 : team2;
    if (team.players && marbleIdx >= 0 && marbleIdx < team.players.length) {
      return team.players[marbleIdx];
    }
    return "OG";
  };

  const winnerTeam = entry.winner === entry.team1Index ? team1 : team2;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">Match Highlights</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-xl leading-none px-2"
          >
            ✕
          </button>
        </div>

        <div className="flex items-center justify-between mb-6 px-2">
          <div className="flex items-center gap-2 flex-1">
            {team1.flag ? (
              <span className="text-2xl">{team1.flag}</span>
            ) : (
              <div
                className="w-8 h-8 rounded-full"
                style={{ backgroundColor: team1.fill, border: `2px solid ${team1.stroke}` }}
              />
            )}
            <span className="font-bold text-white text-sm">{team1.name}</span>
          </div>

          <div className="text-center px-4">
            <div className="text-3xl font-mono font-bold text-white">
              {phase === "intro" ? "—" : runningScore[0]} - {phase === "intro" ? "—" : runningScore[1]}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-1 justify-end">
            <span className="font-bold text-white text-sm">{team2.name}</span>
            {team2.flag ? (
              <span className="text-2xl">{team2.flag}</span>
            ) : (
              <div
                className="w-8 h-8 rounded-full"
                style={{ backgroundColor: team2.fill, border: `2px solid ${team2.stroke}` }}
              />
            )}
          </div>
        </div>

        {phase === "intro" && (
          <div className="text-center py-8 animate-pulse">
            <div className="text-gray-400 text-sm">Loading highlights...</div>
          </div>
        )}

        {(phase === "goals" || phase === "result") && (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {sortedGoals.length === 0 ? (
              <div className="text-center py-6 text-gray-500 text-sm">
                No goals were scored — decided by golden goal or draw
              </div>
            ) : (
              sortedGoals.map((goal, i) => {
                const isVisible = i < visibleGoals;
                if (!isVisible) return null;

                const scorerName = getGoalScorerName(goal.teamIndex, goal.marbleIndex);
                const team = goal.teamIndex === 0 ? team1 : team2;
                const isLeft = goal.teamIndex === 0;

                return (
                  <div
                    key={i}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg bg-gray-800/50 animate-in fade-in slide-in-from-bottom-2 duration-500"
                  >
                    {isLeft ? (
                      <>
                        <div className="flex items-center gap-2 flex-1">
                          <span className="text-yellow-400 text-sm">⚽</span>
                          <span className="font-semibold text-sm" style={{ color: team.fill }}>
                            {scorerName}
                          </span>
                        </div>
                        <span className="text-gray-500 text-xs font-mono">{goal.matchSecond}'</span>
                        <div className="flex-1" />
                      </>
                    ) : (
                      <>
                        <div className="flex-1" />
                        <span className="text-gray-500 text-xs font-mono">{goal.matchSecond}'</span>
                        <div className="flex items-center gap-2 flex-1 justify-end">
                          <span className="font-semibold text-sm" style={{ color: team.fill }}>
                            {scorerName}
                          </span>
                          <span className="text-yellow-400 text-sm">⚽</span>
                        </div>
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {phase === "result" && (
          <div className="mt-4 pt-4 border-t border-gray-700 text-center animate-in fade-in duration-500">
            <div className="text-lg font-bold">
              {winnerTeam.flag && <span className="mr-2">{winnerTeam.flag}</span>}
              <span style={{ color: winnerTeam.fill }}>{winnerTeam.name}</span>
              <span className="text-white"> wins!</span>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Final Score: {entry.score[0]} - {entry.score[1]}
            </div>
          </div>
        )}

        <div className="mt-4 text-center">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
