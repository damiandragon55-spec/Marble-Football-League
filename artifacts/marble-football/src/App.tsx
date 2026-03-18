import { useState, useCallback } from "react";
import type { TournamentState } from "@/game/types";
import { type TeamMode, type TeamDef, getTeams } from "@/game/constants";
import {
  createTournament,
  advanceTournament,
  recordLeg1,
  getCurrentMatch,
  needsTwoLegs,
} from "@/game/tournament";
import TournamentBracket from "@/components/TournamentBracket";
import MatchView from "@/components/MatchView";
import ModeSelect from "@/components/ModeSelect";

function App() {
  const [mode, setMode] = useState<TeamMode | null>(null);
  const [teams, setTeams] = useState<TeamDef[]>([]);
  const [tournament, setTournament] = useState<TournamentState | null>(null);

  const handleSelectMode = useCallback((selectedMode: TeamMode) => {
    const t = getTeams(selectedMode);
    setMode(selectedMode);
    setTeams(t);
    setTournament(createTournament(selectedMode === "champions"));
  }, []);

  const handleBackToMenu = useCallback(() => {
    setMode(null);
    setTeams([]);
    setTournament(null);
  }, []);

  if (!mode || !tournament) {
    return <ModeSelect onSelect={handleSelectMode} />;
  }

  const currentMatch = getCurrentMatch(tournament);
  const twoLeg = needsTwoLegs(tournament);
  const isLeg1 = twoLeg && tournament.currentLeg === 1;
  const isLeg2 = twoLeg && tournament.currentLeg === 2;

  const handleStartMatch = () => {
    setTournament((prev) => prev ? { ...prev, isMatchActive: true } : prev);
  };

  const handleLegEnd = (scores: [number, number]) => {
    if (!tournament || !currentMatch) return;

    if (isLeg1) {
      setTournament((prev) => prev ? recordLeg1(prev, scores) : prev);
    } else if (isLeg2) {
      const normalizedScores: [number, number] = [scores[1], scores[0]];

      if (currentMatch.leg2Scores) {
        const ggWinner = scores[0] > scores[1] ? currentMatch.team2Index : currentMatch.team1Index;
        setTournament((prev) => prev ? advanceTournament(prev, ggWinner, currentMatch.leg2Scores!) : prev);
        return;
      }

      const leg1 = currentMatch.leg1Scores!;
      const agg1 = leg1[0] + normalizedScores[0];
      const agg2 = leg1[1] + normalizedScores[1];

      if (agg1 === agg2) {
        setTournament((prev) => {
          if (!prev) return prev;
          const match = { ...prev.rounds[prev.currentRound][prev.currentMatch] };
          match.leg2Scores = normalizedScores;
          const rounds = prev.rounds.map((r) => [...r]);
          rounds[prev.currentRound][prev.currentMatch] = match;
          return { ...prev, rounds, isMatchActive: true };
        });
        return;
      }

      const winner = agg1 > agg2 ? currentMatch.team1Index : currentMatch.team2Index;
      setTournament((prev) => prev ? advanceTournament(prev, winner, normalizedScores) : prev);
    } else {
      const winner = scores[0] > scores[1]
        ? currentMatch.team1Index
        : scores[1] > scores[0]
        ? currentMatch.team2Index
        : null;

      if (winner !== null) {
        setTournament((prev) => prev ? advanceTournament(prev, winner) : prev);
      }
    }
  };

  const handleNewTournament = () => {
    setTournament(createTournament(mode === "champions"));
  };

  let legLabel: string | null = null;
  let allowGoldenGoal = true;
  let goldenGoalFromStart = false;
  let aggregateScores: [number, number] | null = null;

  let displayTeam1 = currentMatch?.team1Index ?? 0;
  let displayTeam2 = currentMatch?.team2Index ?? 0;
  let homeTeamIndex = -1;

  if (twoLeg && currentMatch) {
    if (isLeg1) {
      legLabel = "Leg 1 of 2";
      homeTeamIndex = 0;
      allowGoldenGoal = false;
    } else if (isLeg2) {
      displayTeam1 = currentMatch.team2Index;
      displayTeam2 = currentMatch.team1Index;
      homeTeamIndex = 0;

      legLabel = "Leg 2 of 2";

      if (currentMatch.leg1Scores) {
        aggregateScores = [currentMatch.leg1Scores[1], currentMatch.leg1Scores[0]];

        if (currentMatch.leg2Scores) {
          aggregateScores[0] += currentMatch.leg2Scores[1];
          aggregateScores[1] += currentMatch.leg2Scores[0];
          goldenGoalFromStart = true;
          allowGoldenGoal = true;
          legLabel = "Golden Goal — Aggregate Tied";
        } else {
          allowGoldenGoal = false;
        }
      }
    }
  }

  const matchKey = twoLeg
    ? `${tournament.currentRound}-${tournament.currentMatch}-leg${tournament.currentLeg}-${currentMatch?.leg2Scores ? "gg" : ""}`
    : `${tournament.currentRound}-${tournament.currentMatch}`;

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <header className="text-center py-6">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
          Marble Football
        </h1>
        <p className="text-gray-400 mt-1 text-sm">
          {mode === "marbles" ? "Coloured Marbles" : mode === "countries" ? "International" : "Champions League"} Tournament
        </p>
        <button
          onClick={handleBackToMenu}
          className="mt-2 text-xs text-gray-500 hover:text-gray-300 transition-colors underline"
        >
          Change Mode
        </button>
      </header>

      {tournament.isMatchActive && currentMatch ? (
        <MatchView
          key={matchKey}
          team1Index={displayTeam1}
          team2Index={displayTeam2}
          teams={teams}
          homeTeamIndex={homeTeamIndex}
          allowGoldenGoal={allowGoldenGoal}
          goldenGoalFromStart={goldenGoalFromStart}
          legLabel={legLabel}
          aggregateScores={aggregateScores}
          onLegEnd={handleLegEnd}
        />
      ) : null}

      {!tournament.isMatchActive && isLeg2 && currentMatch?.leg1Scores && (
        <div className="text-center py-6">
          <div className="text-lg text-gray-300 mb-2">
            Leg 1 Result: <span className="font-bold text-white">
              {teams[currentMatch.team1Index].name} {currentMatch.leg1Scores[0]} - {currentMatch.leg1Scores[1]} {teams[currentMatch.team2Index].name}
            </span>
          </div>
          <div className="text-sm text-gray-400 mb-4">
            Now {teams[currentMatch.team2Index].name} plays at home
          </div>
        </div>
      )}

      <div className={tournament.isMatchActive ? "mt-8" : ""}>
        <TournamentBracket
          tournament={tournament}
          teams={teams}
          onStartMatch={handleStartMatch}
          onNewTournament={handleNewTournament}
        />
      </div>
    </div>
  );
}

export default App;
