import type { TournamentState, MatchPairing } from "@/game/types";
import type { TeamDef } from "@/game/constants";
import { needsTwoLegs } from "@/game/tournament";

interface TournamentBracketProps {
  tournament: TournamentState;
  teams: TeamDef[];
  onStartMatch: () => void;
  onNewTournament: () => void;
  onViewHighlight?: (match: MatchPairing) => void;
}

function getRoundNames(totalRounds: number): string[] {
  const names: string[] = [];
  for (let i = 0; i < totalRounds; i++) {
    const teamsInRound = Math.pow(2, totalRounds - i);
    if (teamsInRound === 2) names.push("Final");
    else if (teamsInRound === 4) names.push("Semi Finals");
    else if (teamsInRound === 8) names.push("Quarter Finals");
    else names.push(`Round of ${teamsInRound}`);
  }
  return names;
}

export default function TournamentBracket({
  tournament,
  teams,
  onStartMatch,
  onNewTournament,
  onViewHighlight,
}: TournamentBracketProps) {
  const isCurrentMatch = (roundIdx: number, matchIdx: number) =>
    roundIdx === tournament.currentRound && matchIdx === tournament.currentMatch && !tournament.isComplete;

  const twoLeg = needsTwoLegs(tournament);
  const totalRounds = tournament.rounds.length;
  const roundNames = getRoundNames(totalRounds);

  return (
    <div className="w-full max-w-5xl mx-auto p-4">
      {tournament.isComplete && tournament.champion !== null && (
        <div className="text-center mb-8 animate-in fade-in duration-700">
          <div className="text-4xl font-bold mb-2">
            {teams[tournament.champion].flag && (
              <span className="mr-2">{teams[tournament.champion].flag}</span>
            )}
            <span style={{ color: teams[tournament.champion].fill }}>
              {teams[tournament.champion].name}
            </span>{" "}
            wins the tournament!
          </div>
          <button
            onClick={onNewTournament}
            className="mt-4 px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-lg transition-colors shadow-lg"
          >
            New Tournament
          </button>
        </div>
      )}

      <div className="flex gap-2 md:gap-4 overflow-x-auto pb-4 items-start">
        {tournament.rounds.map((round, roundIdx) => {
          if (round.length === 0 && roundIdx > tournament.currentRound) {
            const expectedMatches = Math.pow(2, totalRounds - 1 - roundIdx);
            return (
              <div key={roundIdx} className="flex-1 min-w-[140px]">
                <h3 className="text-center text-sm font-semibold text-gray-400 mb-3">
                  {roundNames[roundIdx]}
                </h3>
                <div className="flex flex-col justify-around h-full gap-2">
                  {Array.from({ length: expectedMatches }).map((_, i) => (
                    <div key={i} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
                      <div className="text-gray-500 text-xs text-center">TBD</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          }
          return (
            <div key={roundIdx} className="flex-1 min-w-[140px]">
              <h3 className="text-center text-sm font-semibold text-gray-300 mb-3">
                {roundNames[roundIdx]}
              </h3>
              <div className="flex flex-col justify-around gap-2">
                {round.map((match, matchIdx) => {
                  const isCurrent = isCurrentMatch(roundIdx, matchIdx);
                  const t1 = teams[match.team1Index];
                  const t2 = teams[match.team2Index];
                  const hasWinner = match.winner !== null;
                  const winner = match.winner;

                  const hasLeg1 = match.leg1Scores !== null;
                  const hasLeg2 = match.leg2Scores !== null;

                  let aggStr = "";
                  if (hasWinner && hasLeg1 && hasLeg2) {
                    const a1 = match.leg1Scores![0] + match.leg2Scores![0];
                    const a2 = match.leg1Scores![1] + match.leg2Scores![1];
                    aggStr = `(${a1}-${a2} agg)`;
                  }

                  let buttonLabel = "Start Match";
                  if (isCurrent && twoLeg) {
                    if (tournament.currentLeg === 1) {
                      buttonLabel = "Play Leg 1";
                    } else {
                      buttonLabel = "Play Leg 2";
                    }
                  }
                  if (isCurrent && roundIdx === totalRounds - 1 && tournament.isTwoLeg) {
                    buttonLabel = "Play Final";
                  }

                  return (
                    <div
                      key={matchIdx}
                      className={`rounded-lg p-2 border transition-all ${
                        isCurrent
                          ? "border-emerald-500 bg-emerald-900/30 shadow-lg shadow-emerald-500/20"
                          : hasWinner
                          ? "border-gray-600 bg-gray-800/60"
                          : "border-gray-700/50 bg-gray-800/40"
                      }`}
                    >
                      <div className="flex flex-col gap-1">
                        <div
                          className={`flex items-center gap-2 px-2 py-1 rounded ${
                            winner === match.team1Index ? "bg-emerald-800/40" : ""
                          }`}
                        >
                          {t1.flag ? (
                            <span className="text-sm flex-shrink-0">{t1.flag}</span>
                          ) : (
                            <div
                              className="w-3 h-3 rounded-full flex-shrink-0"
                              style={{ backgroundColor: t1.fill }}
                            />
                          )}
                          <span className={`text-xs font-medium ${
                            hasWinner && winner !== match.team1Index ? "text-gray-500 line-through" : "text-white"
                          }`}>
                            {t1.name}
                          </span>
                          {winner === match.team1Index && (
                            <span className="text-emerald-400 text-xs ml-auto">W</span>
                          )}
                        </div>
                        <div className="border-t border-gray-700/50" />
                        <div
                          className={`flex items-center gap-2 px-2 py-1 rounded ${
                            winner === match.team2Index ? "bg-emerald-800/40" : ""
                          }`}
                        >
                          {t2.flag ? (
                            <span className="text-sm flex-shrink-0">{t2.flag}</span>
                          ) : (
                            <div
                              className="w-3 h-3 rounded-full flex-shrink-0"
                              style={{ backgroundColor: t2.fill }}
                            />
                          )}
                          <span className={`text-xs font-medium ${
                            hasWinner && winner !== match.team2Index ? "text-gray-500 line-through" : "text-white"
                          }`}>
                            {t2.name}
                          </span>
                          {winner === match.team2Index && (
                            <span className="text-emerald-400 text-xs ml-auto">W</span>
                          )}
                        </div>
                      </div>

                      {aggStr && (
                        <div className="text-center text-[10px] text-gray-400 mt-1">{aggStr}</div>
                      )}

                      {hasLeg1 && !hasWinner && (
                        <div className="text-center text-[10px] text-gray-400 mt-1">
                          Leg 1: {match.leg1Scores![0]}-{match.leg1Scores![1]}
                        </div>
                      )}

                      {isCurrent && !tournament.isMatchActive && (
                        <button
                          onClick={onStartMatch}
                          className="w-full mt-2 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded text-xs transition-colors"
                        >
                          {buttonLabel}
                        </button>
                      )}

                      {hasWinner && match.goalClips && match.goalClips.length > 0 && onViewHighlight && (
                        <button
                          onClick={() => onViewHighlight(match)}
                          className="w-full mt-1 px-3 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded text-[10px] transition-colors"
                        >
                          View Highlights
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
