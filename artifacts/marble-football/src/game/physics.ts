import type { Marble, Ball, Vec2, MatchState } from "./types";
import {
  FIELD_WIDTH,
  FIELD_HEIGHT,
  GOAL_WIDTH,
  GOAL_HEIGHT,
  MARBLE_RADIUS,
  BALL_RADIUS,
  MARBLES_PER_TEAM,
  BALL_FRICTION,
  MARBLE_SPEED,
  KICK_FORCE,
  WALL_BOUNCE,
  MARBLE_BOUNCE,
  BALL_MARBLE_BOUNCE,
  GOAL_FLASH_DURATION,
  MATCH_DURATION,
} from "./constants";

function dist(a: Vec2, b: Vec2): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function normalize(v: Vec2): Vec2 {
  const len = Math.sqrt(v.x * v.x + v.y * v.y);
  if (len === 0) return { x: 0, y: 0 };
  return { x: v.x / len, y: v.y / len };
}

function randomInRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function randomDirection(speedMultiplier: number = 1): Vec2 {
  const angle = Math.random() * Math.PI * 2;
  const speed = MARBLE_SPEED * (1.5 + Math.random() * 1.5) * speedMultiplier;
  return { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed };
}

const goalYTop = (FIELD_HEIGHT - GOAL_HEIGHT) / 2;
const goalYBottom = (FIELD_HEIGHT + GOAL_HEIGHT) / 2;
const goalCenterY = FIELD_HEIGHT / 2;

let frameCount = 0;

export function createInitialState(homeTeamIndex: number = -1): MatchState {
  const marbles: Marble[] = [];
  frameCount = 0;

  for (let t = 0; t < 2; t++) {
    const isHome = t === homeTeamIndex;
    const speedMult = homeTeamIndex === -1 ? 1 : isHome ? 1.3 : 1.0;

    for (let i = 0; i < MARBLES_PER_TEAM; i++) {
      const isLeft = t === 0;
      const isGK = i === 0;

      let x: number, y: number;
      let vel: Vec2;

      if (isGK) {
        x = isLeft ? GOAL_WIDTH + 22 : FIELD_WIDTH - GOAL_WIDTH - 22;
        y = goalCenterY;
        vel = { x: 0, y: 0 };
      } else {
        const xMin = isLeft ? GOAL_WIDTH + 50 : FIELD_WIDTH / 2 + 20;
        const xMax = isLeft ? FIELD_WIDTH / 2 - 20 : FIELD_WIDTH - GOAL_WIDTH - 50;
        x = randomInRange(xMin, xMax);
        y = randomInRange(MARBLE_RADIUS + 10, FIELD_HEIGHT - MARBLE_RADIUS - 10);
        vel = randomDirection(speedMult);
      }

      marbles.push({
        pos: { x, y },
        vel,
        radius: MARBLE_RADIUS,
        teamIndex: t,
        isGoalkeeper: isGK,
      });
    }
  }

  const ball: Ball = {
    pos: { x: FIELD_WIDTH / 2, y: FIELD_HEIGHT / 2 },
    vel: { x: 0, y: 0 },
    radius: BALL_RADIUS,
  };

  return {
    marbles,
    ball,
    scores: [0, 0],
    timeLeft: 0,
    matchDuration: MATCH_DURATION,
    isGoldenGoal: false,
    isRunning: false,
    isFinished: false,
    winner: null,
    lastGoalTeam: null,
    goalAnimation: 0,
    lastTouchByTeam: [null, null],
    lastTouchTeamIndex: null,
    wasOnTargetBeforeTouch: [false, false],
    goalEvents: [],
  };
}

function applyGoalkeeperAI(marble: Marble) {
  const isLeft = marble.teamIndex === 0;
  const gkX = isLeft ? GOAL_WIDTH + 22 : FIELD_WIDTH - GOAL_WIDTH - 22;

  const period = 90;
  const phase = (frameCount % period) / period;
  const targetY = goalCenterY + Math.sin(phase * Math.PI * 2) * (GOAL_HEIGHT / 2 - MARBLE_RADIUS - 5);

  const dx = gkX - marble.pos.x;
  const dy = targetY - marble.pos.y;

  marble.vel.x = dx * 0.15;
  marble.vel.y = dy * 0.15;

  const speed = Math.sqrt(marble.vel.x * marble.vel.x + marble.vel.y * marble.vel.y);
  const maxGKSpeed = MARBLE_SPEED * 1.5;
  if (speed > maxGKSpeed) {
    marble.vel.x = (marble.vel.x / speed) * maxGKSpeed;
    marble.vel.y = (marble.vel.y / speed) * maxGKSpeed;
  }
}

function resolveCircleCollision(
  pos1: Vec2,
  vel1: Vec2,
  r1: number,
  pos2: Vec2,
  vel2: Vec2,
  r2: number,
  bounce: number
): [Vec2, Vec2] {
  const dx = pos2.x - pos1.x;
  const dy = pos2.y - pos1.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  const minDist = r1 + r2;

  if (d >= minDist || d === 0) return [vel1, vel2];

  const nx = dx / d;
  const ny = dy / d;

  const dvx = vel1.x - vel2.x;
  const dvy = vel1.y - vel2.y;
  const dvn = dvx * nx + dvy * ny;

  if (dvn <= 0) return [vel1, vel2];

  const newVel1 = {
    x: vel1.x - dvn * nx * bounce,
    y: vel1.y - dvn * ny * bounce,
  };
  const newVel2 = {
    x: vel2.x + dvn * nx * bounce,
    y: vel2.y + dvn * ny * bounce,
  };

  const overlap = minDist - d;
  pos1.x -= nx * (overlap / 2);
  pos1.y -= ny * (overlap / 2);
  pos2.x += nx * (overlap / 2);
  pos2.y += ny * (overlap / 2);

  return [newVel1, newVel2];
}

function wallBounce(obj: { pos: Vec2; vel: Vec2; radius: number }) {
  if (obj.pos.x - obj.radius < GOAL_WIDTH) {
    const inGoalY = obj.pos.y > goalYTop && obj.pos.y < goalYBottom;
    if (!inGoalY) {
      obj.pos.x = GOAL_WIDTH + obj.radius;
      obj.vel.x = Math.abs(obj.vel.x) * WALL_BOUNCE;
    }
  }
  if (obj.pos.x + obj.radius > FIELD_WIDTH - GOAL_WIDTH) {
    const inGoalY = obj.pos.y > goalYTop && obj.pos.y < goalYBottom;
    if (!inGoalY) {
      obj.pos.x = FIELD_WIDTH - GOAL_WIDTH - obj.radius;
      obj.vel.x = -Math.abs(obj.vel.x) * WALL_BOUNCE;
    }
  }

  if (obj.pos.y - obj.radius < 0) {
    obj.pos.y = obj.radius;
    obj.vel.y = Math.abs(obj.vel.y) * WALL_BOUNCE;
  }
  if (obj.pos.y + obj.radius > FIELD_HEIGHT) {
    obj.pos.y = FIELD_HEIGHT - obj.radius;
    obj.vel.y = -Math.abs(obj.vel.y) * WALL_BOUNCE;
  }

  if (obj.pos.x - obj.radius < 0) {
    obj.pos.x = obj.radius;
    obj.vel.x = Math.abs(obj.vel.x) * WALL_BOUNCE;
  }
  if (obj.pos.x + obj.radius > FIELD_WIDTH) {
    obj.pos.x = FIELD_WIDTH - obj.radius;
    obj.vel.x = -Math.abs(obj.vel.x) * WALL_BOUNCE;
  }
}

function isBallOnTarget(ball: Ball, forTeamGoal: number): boolean {
  const goalX = forTeamGoal === 0 ? GOAL_WIDTH : FIELD_WIDTH - GOAL_WIDTH;
  const movingToward = forTeamGoal === 0 ? ball.vel.x < -0.5 : ball.vel.x > 0.5;
  if (!movingToward) return false;

  const dx = goalX - ball.pos.x;
  const t = dx / ball.vel.x;
  if (t <= 0) return false;

  const futureY = ball.pos.y + ball.vel.y * t;
  return futureY > goalYTop && futureY < goalYBottom;
}

function checkGoal(ball: Ball): number | null {
  if (ball.pos.y > goalYTop && ball.pos.y < goalYBottom) {
    if (ball.pos.x - ball.radius <= GOAL_WIDTH) {
      return 1;
    }
    if (ball.pos.x + ball.radius >= FIELD_WIDTH - GOAL_WIDTH) {
      return 0;
    }
  }
  return null;
}

function resetAfterGoal(state: MatchState, homeTeamIndex: number = -1) {
  state.ball.pos = { x: FIELD_WIDTH / 2, y: FIELD_HEIGHT / 2 };
  state.ball.vel = { x: 0, y: 0 };
  state.lastTouchByTeam = [null, null];
  state.lastTouchTeamIndex = null;
  state.wasOnTargetBeforeTouch = [false, false];

  state.marbles.forEach((m) => {
    const isLeft = m.teamIndex === 0;
    const isHome = m.teamIndex === homeTeamIndex;
    const speedMult = homeTeamIndex === -1 ? 1 : isHome ? 1.3 : 1.0;

    if (m.isGoalkeeper) {
      m.pos.x = isLeft ? GOAL_WIDTH + 22 : FIELD_WIDTH - GOAL_WIDTH - 22;
      m.pos.y = goalCenterY;
      m.vel = { x: 0, y: 0 };
    } else {
      const xMin = isLeft ? GOAL_WIDTH + 50 : FIELD_WIDTH / 2 + 20;
      const xMax = isLeft ? FIELD_WIDTH / 2 - 20 : FIELD_WIDTH - GOAL_WIDTH - 50;
      m.pos.x = randomInRange(xMin, xMax);
      m.pos.y = randomInRange(MARBLE_RADIUS + 10, FIELD_HEIGHT - MARBLE_RADIUS - 10);
      m.vel = randomDirection(speedMult);
    }
  });
}

export function stepPhysics(state: MatchState, homeTeamIndex: number = -1): MatchState {
  if (!state.isRunning || state.isFinished) return state;

  frameCount++;

  if (state.goalAnimation > 0) {
    state.goalAnimation--;
    if (state.goalAnimation === 0) {
      if (state.isGoldenGoal && state.lastGoalTeam !== null) {
        state.isFinished = true;
        state.isRunning = false;
        state.winner = state.lastGoalTeam;
        return state;
      }
      resetAfterGoal(state, homeTeamIndex);
    }
    return state;
  }

  for (const marble of state.marbles) {
    if (marble.isGoalkeeper) {
      applyGoalkeeperAI(marble);
    }
  }

  for (const marble of state.marbles) {
    marble.pos.x += marble.vel.x;
    marble.pos.y += marble.vel.y;
  }

  state.ball.pos.x += state.ball.vel.x;
  state.ball.pos.y += state.ball.vel.y;
  state.ball.vel.x *= BALL_FRICTION;
  state.ball.vel.y *= BALL_FRICTION;

  for (let i = 0; i < state.marbles.length; i++) {
    for (let j = i + 1; j < state.marbles.length; j++) {
      const m1 = state.marbles[i];
      const m2 = state.marbles[j];
      const [v1, v2] = resolveCircleCollision(
        m1.pos, m1.vel, m1.radius,
        m2.pos, m2.vel, m2.radius,
        MARBLE_BOUNCE
      );
      m1.vel = v1;
      m2.vel = v2;
    }
  }

  for (let i = 0; i < state.marbles.length; i++) {
    const marble = state.marbles[i];
    const d = dist(marble.pos, state.ball.pos);
    if (d < marble.radius + state.ball.radius) {
      const dir = normalize({
        x: state.ball.pos.x - marble.pos.x,
        y: state.ball.pos.y - marble.pos.y,
      });

      state.ball.vel.x += dir.x * KICK_FORCE + marble.vel.x * 0.5;
      state.ball.vel.y += dir.y * KICK_FORCE + marble.vel.y * 0.5;

      const overlap = marble.radius + state.ball.radius - d;
      state.ball.pos.x += dir.x * overlap;
      state.ball.pos.y += dir.y * overlap;

      marble.vel.x -= dir.x * BALL_MARBLE_BOUNCE;
      marble.vel.y -= dir.y * BALL_MARBLE_BOUNCE;

      const localIdx = i < MARBLES_PER_TEAM ? i : i - MARBLES_PER_TEAM;
      const ownGoal = marble.teamIndex;
      state.wasOnTargetBeforeTouch[marble.teamIndex] = isBallOnTarget(state.ball, ownGoal);
      state.lastTouchByTeam[marble.teamIndex] = localIdx;
      state.lastTouchTeamIndex = marble.teamIndex;
    }
  }

  for (const marble of state.marbles) {
    wallBounce(marble);
  }
  wallBounce(state.ball);

  const goalScorer = checkGoal(state.ball);
  if (goalScorer !== null) {
    state.scores[goalScorer]++;
    state.lastGoalTeam = goalScorer;
    state.goalAnimation = GOAL_FLASH_DURATION;

    const matchSecond = Math.max(1, Math.ceil(state.matchDuration - state.timeLeft));
    const defender = 1 - goalScorer;
    const lastTouchWasDefender = state.lastTouchTeamIndex === defender;

    let marbleIndex: number;
    let isOwnGoal = false;
    let ogScorerIndex: number | undefined;
    if (lastTouchWasDefender) {
      const wasOnTarget = state.wasOnTargetBeforeTouch[defender];
      if (wasOnTarget) {
        marbleIndex = state.lastTouchByTeam[goalScorer] ?? -1;
      } else {
        isOwnGoal = true;
        ogScorerIndex = state.lastTouchByTeam[defender] ?? -1;
        marbleIndex = -1;
      }
    } else {
      marbleIndex = state.lastTouchByTeam[goalScorer] ?? -1;
    }

    state.goalEvents.push({
      teamIndex: goalScorer,
      marbleIndex,
      matchSecond,
      isOwnGoal,
      ogScorerIndex,
    });

    if (state.isGoldenGoal) {
      return state;
    }
  }

  return state;
}
