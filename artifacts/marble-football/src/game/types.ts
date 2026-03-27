export interface Vec2 {
  x: number;
  y: number;
}

export interface Marble {
  pos: Vec2;
  vel: Vec2;
  radius: number;
  teamIndex: number;
  isGoalkeeper: boolean;
}

export interface Ball {
  pos: Vec2;
  vel: Vec2;
  radius: number;
}

export interface Goal {
  x: number;
  yTop: number;
  yBottom: number;
  width: number;
}

export interface TeamColor {
  name: string;
  fill: string;
  stroke: string;
}

export interface GoalEvent {
  teamIndex: number;
  marbleIndex: number;
  matchSecond: number;
  isOwnGoal?: boolean;
  ogScorerIndex?: number;
}

export interface MatchState {
  marbles: Marble[];
  ball: Ball;
  scores: [number, number];
  timeLeft: number;
  matchDuration: number;
  isGoldenGoal: boolean;
  isRunning: boolean;
  isFinished: boolean;
  winner: number | null;
  lastGoalTeam: number | null;
  goalAnimation: number;
  lastTouchByTeam: [number | null, number | null];
  lastTouchTeamIndex: number | null;
  wasOnTargetBeforeTouch: [boolean, boolean];
  goalEvents: GoalEvent[];
}

export interface ReplayMarbleInfo {
  teamIndex: number;
  isGoalkeeper: boolean;
  radius: number;
}

export interface ReplayFrame {
  positions: number[];
  scores: [number, number];
  goalAnimation: number;
  lastGoalTeam: number | null;
}

export interface GoalClip {
  marbleInfo: ReplayMarbleInfo[];
  ballRadius: number;
  frames: ReplayFrame[];
  teamIndex: number;
  marbleIndex: number;
  matchSecond: number;
  isOwnGoal?: boolean;
  ogScorerIndex?: number;
}

export interface MatchPairing {
  team1Index: number;
  team2Index: number;
  winner: number | null;
  leg1Scores: [number, number] | null;
  leg2Scores: [number, number] | null;
  goalClips?: GoalClip[];
  goalEvents?: GoalEvent[];
}

export interface TournamentState {
  rounds: MatchPairing[][];
  currentRound: number;
  currentMatch: number;
  currentLeg: number;
  isMatchActive: boolean;
  isComplete: boolean;
  champion: number | null;
  isTwoLeg: boolean;
}
