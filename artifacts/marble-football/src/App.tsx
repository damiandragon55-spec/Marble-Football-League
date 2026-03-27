import { useState, useCallback, useRef } from "react";
import type { TournamentState } from "@/game/types";
import { type TeamMode, type TeamDef, getTeams } from "@/game/constants";
import {
  createTournament,
  advanceTournament,
  recordLeg1,
  getCurrentMatch,
  needsTwoLegs,
  isFinalRound,
} from "@/game/tournament";
import type { ImperialismState } from "@/game/imperialism";
import { createImperialism, pickNextTurn, resolveMatch } from "@/game/imperialism";
import { createWorldImperialism } from "@/game/worldMapData";
import TournamentBracket from "@/components/TournamentBracket";
import MatchView from "@/components/MatchView";
import ModeSelect from "@/components/ModeSelect";
import type { GameFormat } from "@/components/ModeSelect";
import ImperialismMap from "@/components/ImperialismMap";
import HighlightReel from "@/components/HighlightReel";
import type { HighlightReelData } from "@/components/HighlightReel";

function App() {
  const [mode, setMode] = useState<TeamMode | null>(null);
  const [format, setFormat] = useState<GameFormat>("bracket");
  const [teams, setTeams] = useState<TeamDef[]>([]);
  const [tournament, setTournament] = useState<TournamentState | null>(null);
  const [imperialism, setImperialism] = useState<ImperialismState | null>(null);

  const handleSelectMode = useCallback((selectedMode: TeamMode, selectedFormat: GameFormat) => {
    const t = getTeams(selectedMode, selectedFormat);
    setMode(selectedMode);
    setFormat(selectedFormat);
    setTeams(t);
    if (selectedFormat === "imperialism") {
      if (selectedMode === "countries") {
        setImperialism(createWorldImperialism(t.length));
      } else {
        setImperialism(createImperialism(t.length));
      }
      setTournament(null);
    } else {
      setTournament(createTournament(selectedMode === "champions" || selectedMode === "classic", t.length));
      setImperialism(null);
    }
  }, []);

  const handleBackToMenu = useCallback(() => {
    setMode(null);
    setTeams([]);
    setTournament(null);
    setImperialism(null);
  }, []);

  if (!mode) {
    return <ModeSelect onSelect={handleSelectMode} />;
  }

  if (format === "imperialism" && imperialism) {
    return (
      <ImperialismApp
        mode={mode}
        teams={teams}
        imperialism={imperialism}
        setImperialism={setImperialism}
        onBackToMenu={handleBackToMenu}
      />
    );
  }

  if (!tournament) {
    return <ModeSelect onSelect={handleSelectMode} />;
  }

  return (
    <BracketApp
      mode={mode}
      teams={teams}
      tournament={tournament}
      setTournament={setTournament}
      onBackToMenu={handleBackToMenu}
    />
  );
}

function ImperialismApp({
  mode,
  teams,
  imperialism,
  setImperialism,
  onBackToMenu,
}: {
  mode: TeamMode;
  teams: TeamDef[];
  imperialism: ImperialismState;
  setImperialism: (s: ImperialismState | ((prev: ImperialismState) => ImperialismState)) => void;
  onBackToMenu: () => void;
}) {
  const handleNextTurn = () => {
    setImperialism((prev: ImperialismState) => pickNextTurn(prev));
  };

  const handleStartMatch = () => {
    setImperialism((prev: ImperialismState) => ({ ...prev, isMatchActive: true }));
  };

  const handleMatchEnd = (scores: [number, number], goalEvents: import("@/game/types").GoalEvent[], goalClips: import("@/game/types").GoalClip[]) => {
    setImperialism((prev: ImperialismState) => {
      if (prev.currentAttacker === null || prev.currentDefender === null) return prev;

      let winner: number;
      if (scores[0] > scores[1]) {
        winner = prev.currentDefender;
      } else if (scores[1] > scores[0]) {
        winner = prev.currentAttacker;
      } else {
        return { ...prev, isMatchActive: true };
      }

      return resolveMatch(prev, winner, {
        score: scores,
        team1Index: prev.currentDefender,
        team2Index: prev.currentAttacker,
        goalEvents,
        goalClips,
      });
    });
  };

  const handleNewGame = () => {
    if (mode === "countries") {
      setImperialism(createWorldImperialism(teams.length));
    } else {
      setImperialism(createImperialism(teams.length));
    }
  };

  const matchKey = imperialism.currentAttacker !== null && imperialism.currentDefender !== null
    ? `imp-${imperialism.turnLog.length}-${imperialism.currentAttacker}-${imperialism.currentDefender}`
    : "imp-idle";

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <header className="text-center py-6">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
          Marble Football
        </h1>
        <p className="text-gray-400 mt-1 text-sm">
          {mode === "classic" ? "Classic" : mode === "marbles" ? "Coloured Marbles" : mode === "countries" ? "International" : "Champions League"} — Imperialism
        </p>
      </header>

      {imperialism.isMatchActive &&
        imperialism.currentAttacker !== null &&
        imperialism.currentDefender !== null ? (
        <MatchView
          key={matchKey}
          team1Index={imperialism.currentDefender}
          team2Index={imperialism.currentAttacker}
          teams={teams}
          homeTeamIndex={0}
          allowGoldenGoal={true}
          goldenGoalFromStart={false}
          legLabel={null}
          aggregateScores={null}
          onLegEnd={handleMatchEnd}
        />
      ) : (
        <ImperialismMap
          state={imperialism}
          teams={teams}
          onNextTurn={handleNextTurn}
          onStartMatch={handleStartMatch}
          onNewGame={handleNewGame}
          onBackToMenu={onBackToMenu}
        />
      )}
    </div>
  );
}

function BracketApp({
  mode,
  teams,
  tournament,
  setTournament,
  onBackToMenu,
}: {
  mode: TeamMode;
  teams: TeamDef[];
  tournament: TournamentState;
  setTournament: (s: TournamentState | ((prev: TournamentState | null) => TournamentState | null)) => void;
  onBackToMenu: () => void;
}) {
  const currentMatch = getCurrentMatch(tournament);
  const twoLeg = needsTwoLegs(tournament);
  const isLeg1 = twoLeg && tournament.currentLeg === 1;
  const isLeg2 = twoLeg && tournament.currentLeg === 2;
  const [pendingHighlight, setPendingHighlight] = useState<HighlightReelData | null>(null);
  const [viewingHighlight, setViewingHighlight] = useState<HighlightReelData | null>(null);
  const accumulatedClipsRef = useRef<import("@/game/types").GoalClip[]>([]);
  const accumulatedEventsRef = useRef<import("@/game/types").GoalEvent[]>([]);

  const handleStartMatch = () => {
    setTournament((prev) => prev ? { ...prev, isMatchActive: true } : prev);
  };

  const showHighlight = (
    t1Idx: number, t2Idx: number,
    score: [number, number], winner: number,
    clips: import("@/game/types").GoalClip[],
    events: import("@/game/types").GoalEvent[],
  ) => {
    setPendingHighlight({
      team1Index: t1Idx,
      team2Index: t2Idx,
      score,
      winner,
      goalClips: clips,
      goalEvents: events,
    });
  };

  const storeClipsOnMatch = (
    clips: import("@/game/types").GoalClip[],
    events: import("@/game/types").GoalEvent[],
  ) => {
    setTournament((prev) => {
      if (!prev) return prev;
      const rounds = prev.rounds.map((r) => [...r]);
      const match = { ...rounds[prev.currentRound][prev.currentMatch] };
      match.goalClips = [...(match.goalClips ?? []), ...clips];
      match.goalEvents = [...(match.goalEvents ?? []), ...events];
      rounds[prev.currentRound][prev.currentMatch] = match;
      return { ...prev, rounds };
    });
  };

  const handleLegEnd = (scores: [number, number], goalEvents?: import("@/game/types").GoalEvent[], goalClips?: import("@/game/types").GoalClip[]) => {
    if (!tournament || !currentMatch) return;

    const clips = goalClips ?? [];
    const events = goalEvents ?? [];

    if (isLeg1) {
      accumulatedClipsRef.current = [...clips];
      accumulatedEventsRef.current = [...events];
      setTournament((prev) => prev ? recordLeg1(prev, scores) : prev);
    } else if (isLeg2) {
      const normalizedScores: [number, number] = [scores[1], scores[0]];
      const allClips = [...accumulatedClipsRef.current, ...clips];
      const allEvents = [...accumulatedEventsRef.current, ...events];

      if (currentMatch.leg2Scores) {
        const ggWinner = scores[0] > scores[1] ? currentMatch.team2Index : currentMatch.team1Index;
        const finalAllClips = [...allClips];
        const finalAllEvents = [...allEvents];
        storeClipsOnMatch(finalAllClips, finalAllEvents);
        const aggScore: [number, number] = [
          currentMatch.leg1Scores![0] + normalizedScores[0],
          currentMatch.leg1Scores![1] + normalizedScores[1],
        ];
        showHighlight(currentMatch.team1Index, currentMatch.team2Index, aggScore, ggWinner, finalAllClips, finalAllEvents);
        setTournament((prev) => prev ? advanceTournament(prev, ggWinner, currentMatch.leg2Scores!) : prev);
        accumulatedClipsRef.current = [];
        accumulatedEventsRef.current = [];
        return;
      }

      const leg1 = currentMatch.leg1Scores!;
      const agg1 = leg1[0] + normalizedScores[0];
      const agg2 = leg1[1] + normalizedScores[1];

      if (agg1 === agg2) {
        accumulatedClipsRef.current = allClips;
        accumulatedEventsRef.current = allEvents;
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
      storeClipsOnMatch(allClips, allEvents);
      showHighlight(currentMatch.team1Index, currentMatch.team2Index, [agg1, agg2], winner, allClips, allEvents);
      setTournament((prev) => prev ? advanceTournament(prev, winner, normalizedScores) : prev);
      accumulatedClipsRef.current = [];
      accumulatedEventsRef.current = [];
    } else {
      const winner = scores[0] > scores[1]
        ? currentMatch.team1Index
        : scores[1] > scores[0]
        ? currentMatch.team2Index
        : null;

      if (winner !== null) {
        setTournament((prev) => {
          if (!prev) return prev;
          const rounds = prev.rounds.map((r) => [...r]);
          const match = { ...rounds[prev.currentRound][prev.currentMatch] };
          match.leg1Scores = scores;
          match.goalClips = clips;
          match.goalEvents = events;
          rounds[prev.currentRound][prev.currentMatch] = match;
          return { ...prev, rounds };
        });
        showHighlight(currentMatch.team1Index, currentMatch.team2Index, scores, winner, clips, events);
        setTournament((prev) => prev ? advanceTournament(prev, winner) : prev);
      }
    }
  };

  const handleNewTournament = () => {
    setTournament(createTournament(mode === "champions" || mode === "classic", teams.length) as any);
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
          {mode === "classic" ? "Classic" : mode === "marbles" ? "Coloured Marbles" : mode === "countries" ? "International" : "Champions League"} Tournament
        </p>
        <button
          onClick={onBackToMenu}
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
          matchDuration={twoLeg && !isFinalRound(tournament) ? 45 : undefined}
          legTimeOffset={twoLeg && !isFinalRound(tournament) && tournament.currentLeg === 2 ? 45 : 0}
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
          onViewHighlight={(match) => {
            if (match.winner !== null && match.goalClips && match.goalEvents) {
              let score: [number, number];
              if (match.leg1Scores && match.leg2Scores) {
                score = [
                  match.leg1Scores[0] + match.leg2Scores[0],
                  match.leg1Scores[1] + match.leg2Scores[1],
                ];
              } else {
                score = match.leg1Scores ?? [0, 0];
              }
              setViewingHighlight({
                team1Index: match.team1Index,
                team2Index: match.team2Index,
                score,
                winner: match.winner,
                goalClips: match.goalClips,
                goalEvents: match.goalEvents,
              });
            }
          }}
        />
      </div>

      {pendingHighlight && (
        <HighlightReel
          entry={pendingHighlight}
          teams={teams}
          onClose={() => setPendingHighlight(null)}
        />
      )}

      {viewingHighlight && (
        <HighlightReel
          entry={viewingHighlight}
          teams={teams}
          onClose={() => setViewingHighlight(null)}
        />
      )}
    </div>
  );
}

export default App;
