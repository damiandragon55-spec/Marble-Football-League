import type { MatchPairing, TournamentState } from "./types";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createTournament(isTwoLeg: boolean = false, teamCount: number = 16): TournamentState {
  const indices = shuffle(Array.from({ length: teamCount }, (_, i) => i));

  const round1: MatchPairing[] = [];
  for (let i = 0; i < teamCount; i += 2) {
    round1.push({
      team1Index: indices[i],
      team2Index: indices[i + 1],
      winner: null,
      leg1Scores: null,
      leg2Scores: null,
    });
  }

  const totalRounds = Math.log2(teamCount);
  const emptyRounds = Array.from({ length: totalRounds - 1 }, () => [] as MatchPairing[]);

  return {
    rounds: [round1, ...emptyRounds],
    currentRound: 0,
    currentMatch: 0,
    currentLeg: 1,
    isMatchActive: false,
    isComplete: false,
    champion: null,
    isTwoLeg,
  };
}

export function isFinalRound(tournament: TournamentState): boolean {
  return tournament.currentRound === tournament.rounds.length - 1;
}

export function needsTwoLegs(tournament: TournamentState): boolean {
  return tournament.isTwoLeg && !isFinalRound(tournament);
}

export function recordLeg1(
  tournament: TournamentState,
  scores: [number, number]
): TournamentState {
  const t = { ...tournament, rounds: tournament.rounds.map((r) => [...r]) };
  const match = { ...t.rounds[t.currentRound][t.currentMatch] };
  match.leg1Scores = scores;
  t.rounds[t.currentRound][t.currentMatch] = match;
  t.currentLeg = 2;
  t.isMatchActive = false;
  return t;
}

export function advanceTournament(
  tournament: TournamentState,
  matchWinner: number,
  leg2Scores?: [number, number]
): TournamentState {
  const t = { ...tournament, rounds: tournament.rounds.map((r) => [...r]) };

  const match = { ...t.rounds[t.currentRound][t.currentMatch] };
  match.winner = matchWinner;
  if (leg2Scores) match.leg2Scores = leg2Scores;
  t.rounds[t.currentRound][t.currentMatch] = match;

  const currentRoundMatches = t.rounds[t.currentRound];
  const isRoundComplete = currentRoundMatches.every((m) => m.winner !== null);

  if (isRoundComplete) {
    if (isFinalRound(t)) {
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
          leg1Scores: null,
          leg2Scores: null,
        });
      }
      t.rounds[t.currentRound + 1] = nextRound;
      t.currentRound++;
      t.currentMatch = 0;
    }
  } else {
    t.currentMatch++;
  }

  t.currentLeg = 1;
  t.isMatchActive = false;
  return t;
}

export function getCurrentMatch(tournament: TournamentState): MatchPairing | null {
  if (tournament.isComplete) return null;
  return tournament.rounds[tournament.currentRound]?.[tournament.currentMatch] ?? null;
}
