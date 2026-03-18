import { useState, useCallback } from "react";
import type { TournamentState } from "@/game/types";
import { type TeamMode, type TeamDef, getTeams } from "@/game/constants";
import { createTournament, advanceTournament, getCurrentMatch } from "@/game/tournament";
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
    setTournament(createTournament());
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

  const handleStartMatch = () => {
    setTournament((prev) => prev ? { ...prev, isMatchActive: true } : prev);
  };

  const handleMatchEnd = (winnerTeamIndex: number) => {
    setTournament((prev) => prev ? advanceTournament(prev, winnerTeamIndex) : prev);
  };

  const handleNewTournament = () => {
    setTournament(createTournament());
  };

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
          key={`${tournament.currentRound}-${tournament.currentMatch}`}
          team1Index={currentMatch.team1Index}
          team2Index={currentMatch.team2Index}
          teams={teams}
          onMatchEnd={handleMatchEnd}
        />
      ) : null}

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
