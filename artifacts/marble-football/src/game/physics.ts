import type { Marble, Ball, Vec2, MatchState } from "./types";
import {
  FIELD_WIDTH,
  FIELD_HEIGHT,
  GOAL_WIDTH,
  GOAL_HEIGHT,
  MARBLE_RADIUS,
  BALL_RADIUS,
  MARBLES_PER_TEAM,
  FRICTION,
  BALL_FRICTION,
  MARBLE_SPEED,
  KICK_FORCE,
  WALL_BOUNCE,
  MARBLE_BOUNCE,
  BALL_MARBLE_BOUNCE,
  GOAL_FLASH_DURATION,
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

const goalYTop = (FIELD_HEIGHT - GOAL_HEIGHT) / 2;
const goalYBottom = (FIELD_HEIGHT + GOAL_HEIGHT) / 2;
const goalCenterY = FIELD_HEIGHT / 2;

let frameCount = 0;

export function createInitialState(): MatchState {
  const marbles: Marble[] = [];
  frameCount = 0;

  for (let t = 0; t < 2; t++) {
    for (let i = 0; i < MARBLES_PER_TEAM; i++) {
      const isLeft = t === 0;
      const isGK = i === 0;

      let x: number, y: number;

      if (isGK) {
        x = isLeft ? GOAL_WIDTH + 20 : FIELD_WIDTH - GOAL_WIDTH - 20;
        y = goalCenterY;
      } else {
        const xMin = isLeft ? GOAL_WIDTH + 50 : FIELD_WIDTH / 2 + 20;
        const xMax = isLeft ? FIELD_WIDTH / 2 - 20 : FIELD_WIDTH - GOAL_WIDTH - 50;
        x = randomInRange(xMin, xMax);
        y = randomInRange(MARBLE_RADIUS + 10, FIELD_HEIGHT - MARBLE_RADIUS - 10);
      }

      marbles.push({
        pos: { x, y },
        vel: {
          x: isGK ? 0 : randomInRange(-MARBLE_SPEED, MARBLE_SPEED),
          y: isGK ? 0 : randomInRange(-MARBLE_SPEED, MARBLE_SPEED),
        },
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
    isGoldenGoal: false,
    isRunning: false,
    isFinished: false,
    winner: null,
    lastGoalTeam: null,
    goalAnimation: 0,
  };
}

function applyGoalkeeperAI(marble: Marble, ball: Ball) {
  const isLeft = marble.teamIndex === 0;
  const gkX = isLeft ? GOAL_WIDTH + 22 : FIELD_WIDTH - GOAL_WIDTH - 22;

  const period = 90;
  const phase = (frameCount % period) / period;
  const oscillateY = goalCenterY + Math.sin(phase * Math.PI * 2) * (GOAL_HEIGHT / 2 - MARBLE_RADIUS - 5);

  const ballNearby = Math.abs(ball.pos.x - gkX) < 150;
  let targetY: number;
  if (ballNearby) {
    targetY = Math.max(goalYTop + MARBLE_RADIUS + 5, Math.min(goalYBottom - MARBLE_RADIUS - 5, ball.pos.y));
  } else {
    targetY = oscillateY;
  }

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

function applyMarbleAI(marble: Marble, ball: Ball) {
  if (marble.isGoalkeeper) {
    applyGoalkeeperAI(marble, ball);
    return;
  }

  const toBall = {
    x: ball.pos.x - marble.pos.x,
    y: ball.pos.y - marble.pos.y,
  };
  const d = Math.sqrt(toBall.x * toBall.x + toBall.y * toBall.y);

  if (d > 0 && d < 200) {
    const dir = normalize(toBall);
    const chaseStrength = 0.06 + Math.random() * 0.04;
    marble.vel.x += dir.x * chaseStrength;
    marble.vel.y += dir.y * chaseStrength;
  }

  const randomness = 1.2;
  marble.vel.x += (Math.random() - 0.5) * randomness;
  marble.vel.y += (Math.random() - 0.5) * randomness;

  if (Math.random() < 0.02) {
    const burstAngle = Math.random() * Math.PI * 2;
    const burstForce = 2 + Math.random() * 2;
    marble.vel.x += Math.cos(burstAngle) * burstForce;
    marble.vel.y += Math.sin(burstAngle) * burstForce;
  }

  const speed = Math.sqrt(marble.vel.x * marble.vel.x + marble.vel.y * marble.vel.y);
  const maxSpeed = MARBLE_SPEED * 2.5;
  if (speed > maxSpeed) {
    marble.vel.x = (marble.vel.x / speed) * maxSpeed;
    marble.vel.y = (marble.vel.y / speed) * maxSpeed;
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

function wallBounce(marble: { pos: Vec2; vel: Vec2; radius: number }) {
  if (marble.pos.x - marble.radius < GOAL_WIDTH) {
    const inGoalY = marble.pos.y > goalYTop && marble.pos.y < goalYBottom;
    if (!inGoalY) {
      marble.pos.x = GOAL_WIDTH + marble.radius;
      marble.vel.x = Math.abs(marble.vel.x) * WALL_BOUNCE;
    }
  }
  if (marble.pos.x + marble.radius > FIELD_WIDTH - GOAL_WIDTH) {
    const inGoalY = marble.pos.y > goalYTop && marble.pos.y < goalYBottom;
    if (!inGoalY) {
      marble.pos.x = FIELD_WIDTH - GOAL_WIDTH - marble.radius;
      marble.vel.x = -Math.abs(marble.vel.x) * WALL_BOUNCE;
    }
  }

  if (marble.pos.y - marble.radius < 0) {
    marble.pos.y = marble.radius;
    marble.vel.y = Math.abs(marble.vel.y) * WALL_BOUNCE;
  }
  if (marble.pos.y + marble.radius > FIELD_HEIGHT) {
    marble.pos.y = FIELD_HEIGHT - marble.radius;
    marble.vel.y = -Math.abs(marble.vel.y) * WALL_BOUNCE;
  }

  if (marble.pos.x - marble.radius < 0) {
    marble.pos.x = marble.radius;
    marble.vel.x = Math.abs(marble.vel.x) * WALL_BOUNCE;
  }
  if (marble.pos.x + marble.radius > FIELD_WIDTH) {
    marble.pos.x = FIELD_WIDTH - marble.radius;
    marble.vel.x = -Math.abs(marble.vel.x) * WALL_BOUNCE;
  }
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

function resetAfterGoal(state: MatchState) {
  state.ball.pos = { x: FIELD_WIDTH / 2, y: FIELD_HEIGHT / 2 };
  state.ball.vel = { x: 0, y: 0 };

  state.marbles.forEach((m) => {
    const isLeft = m.teamIndex === 0;

    if (m.isGoalkeeper) {
      m.pos.x = isLeft ? GOAL_WIDTH + 22 : FIELD_WIDTH - GOAL_WIDTH - 22;
      m.pos.y = goalCenterY;
      m.vel = { x: 0, y: 0 };
    } else {
      const xMin = isLeft ? GOAL_WIDTH + 50 : FIELD_WIDTH / 2 + 20;
      const xMax = isLeft ? FIELD_WIDTH / 2 - 20 : FIELD_WIDTH - GOAL_WIDTH - 50;
      m.pos.x = randomInRange(xMin, xMax);
      m.pos.y = randomInRange(MARBLE_RADIUS + 10, FIELD_HEIGHT - MARBLE_RADIUS - 10);
      m.vel.x = randomInRange(-MARBLE_SPEED, MARBLE_SPEED);
      m.vel.y = randomInRange(-MARBLE_SPEED, MARBLE_SPEED);
    }
  });
}

export function stepPhysics(state: MatchState): MatchState {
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
      resetAfterGoal(state);
    }
    return state;
  }

  for (const marble of state.marbles) {
    applyMarbleAI(marble, state.ball);
  }

  for (const marble of state.marbles) {
    marble.pos.x += marble.vel.x;
    marble.pos.y += marble.vel.y;
    marble.vel.x *= marble.isGoalkeeper ? 0.85 : FRICTION;
    marble.vel.y *= marble.isGoalkeeper ? 0.85 : FRICTION;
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

  for (const marble of state.marbles) {
    const d = dist(marble.pos, state.ball.pos);
    if (d < marble.radius + state.ball.radius) {
      const dir = normalize({
        x: state.ball.pos.x - marble.pos.x,
        y: state.ball.pos.y - marble.pos.y,
      });

      if (marble.isGoalkeeper) {
        state.ball.vel.x = dir.x * KICK_FORCE * 1.5;
        state.ball.vel.y = dir.y * KICK_FORCE * 1.2 + (Math.random() - 0.5) * 3;
      } else {
        const targetX = marble.teamIndex === 0 ? FIELD_WIDTH : 0;
        const toGoal = normalize({
          x: targetX - marble.pos.x,
          y: FIELD_HEIGHT / 2 - marble.pos.y,
        });

        const kickDir = normalize({
          x: dir.x * 0.4 + toGoal.x * 0.6,
          y: dir.y * 0.4 + toGoal.y * 0.6,
        });

        state.ball.vel.x = kickDir.x * KICK_FORCE + marble.vel.x * 0.3;
        state.ball.vel.y = kickDir.y * KICK_FORCE + marble.vel.y * 0.3;
      }

      const overlap = marble.radius + state.ball.radius - d;
      state.ball.pos.x += dir.x * overlap;
      state.ball.pos.y += dir.y * overlap;

      marble.vel.x -= dir.x * BALL_MARBLE_BOUNCE;
      marble.vel.y -= dir.y * BALL_MARBLE_BOUNCE;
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

    if (state.isGoldenGoal) {
      return state;
    }
  }

  return state;
}
