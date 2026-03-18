import type { MatchPairing, TournamentState } from "./types";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createTournament(): TournamentState {
  const indices = shuffle(Array.from({ length: 16 }, (_, i) => i));

  const round1: MatchPairing[] = [];
  for (let i = 0; i < 16; i += 2) {
    round1.push({
      team1Index: indices[i],
      team2Index: indices[i + 1],
      winner: null,
    });
  }

  return {
    rounds: [round1, [], [], []],
    currentRound: 0,
    currentMatch: 0,
    isMatchActive: false,
    isComplete: false,
    champion: null,
  };
}

export function advanceTournament(
  tournament: TournamentState,
  matchWinner: number
): TournamentState {
  const t = { ...tournament, rounds: tournament.rounds.map((r) => [...r]) };

  t.rounds[t.currentRound][t.currentMatch] = {
    ...t.rounds[t.currentRound][t.currentMatch],
    winner: matchWinner,
  };

  const currentRoundMatches = t.rounds[t.currentRound];
  const isRoundComplete = currentRoundMatches.every((m) => m.winner !== null);

  if (isRoundComplete) {
    if (t.currentRound >= 3) {
      t.isComplete = true;
      t.champion = matchWinner;
    } else {
      const winners = currentRoundMatches.map((m) => m.winner!);
      const nextRound: MatchPairing[] = [];
      for (let i = 0; i < winners.length; i += 2) {
        nextRound.push({
          team1Index: winners[i],
          team2Index: winners[i + 1],
          winner: null,
        });
      }
      t.rounds[t.currentRound + 1] = nextRound;
      t.currentRound++;
      t.currentMatch = 0;
    }
  } else {
    t.currentMatch++;
  }

  t.isMatchActive = false;
  return t;
}

export function getCurrentMatch(tournament: TournamentState): MatchPairing | null {
  if (tournament.isComplete) return null;
  return tournament.rounds[tournament.currentRound]?.[tournament.currentMatch] ?? null;
}
