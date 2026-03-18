import { useState, useCallback } from "react";
import type { TournamentState } from "@/game/types";
import { createTournament, advanceTournament, getCurrentMatch } from "@/game/tournament";
import TournamentBracket from "@/components/TournamentBracket";
import MatchView from "@/components/MatchView";

function App() {
  const [tournament, setTournament] = useState<TournamentState>(() => createTournament());

  const currentMatch = getCurrentMatch(tournament);

  const handleStartMatch = useCallback(() => {
    setTournament((prev) => ({ ...prev, isMatchActive: true }));
  }, []);

  const handleMatchEnd = useCallback((winnerTeamIndex: number) => {
    setTournament((prev) => advanceTournament(prev, winnerTeamIndex));
  }, []);

  const handleNewTournament = useCallback(() => {
    setTournament(createTournament());
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <header className="text-center py-6">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
          Marble Football
        </h1>
        <p className="text-gray-400 mt-1 text-sm">16-Team Elimination Tournament</p>
      </header>

      {tournament.isMatchActive && currentMatch ? (
        <MatchView
          key={`${tournament.currentRound}-${tournament.currentMatch}`}
          team1Index={currentMatch.team1Index}
          team2Index={currentMatch.team2Index}
          onMatchEnd={handleMatchEnd}
        />
      ) : null}

      <div className={tournament.isMatchActive ? "mt-8" : ""}>
        <TournamentBracket
          tournament={tournament}
          onStartMatch={handleStartMatch}
          onNewTournament={handleNewTournament}
        />
      </div>
    </div>
  );
}

export default App;
