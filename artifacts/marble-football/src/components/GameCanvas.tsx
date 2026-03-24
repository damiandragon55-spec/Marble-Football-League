import { useRef, useEffect, useCallback, useState } from "react";
import type { MatchState } from "@/game/types";
import type { TeamDef } from "@/game/constants";
import {
  FIELD_WIDTH,
  FIELD_HEIGHT,
  GOAL_WIDTH,
  GOAL_HEIGHT,
} from "@/game/constants";
import { getFlagImage, preloadFlags, drawCircularFlag } from "@/game/flagLoader";

interface GameCanvasProps {
  matchState: MatchState;
  team1Index: number;
  team2Index: number;
  teams: TeamDef[];
}

export default function GameCanvas({ matchState, team1Index, team2Index, teams }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [flagsReady, setFlagsReady] = useState(0);

  useEffect(() => {
    const codes: string[] = [];
    const t1 = teams[team1Index];
    const t2 = teams[team2Index];
    if (t1?.countryCode) codes.push(t1.countryCode);
    if (t2?.countryCode) codes.push(t2.countryCode);
    if (codes.length > 0) {
      preloadFlags(codes, () => setFlagsReady((n) => n + 1));
    }
  }, [teams, team1Index, team2Index]);

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, scale: number) => {
      ctx.save();
      ctx.scale(scale, scale);

      ctx.fillStyle = "#2d8a4e";
      ctx.fillRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT);

      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(FIELD_WIDTH / 2, 0);
      ctx.lineTo(FIELD_WIDTH / 2, FIELD_HEIGHT);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(FIELD_WIDTH / 2, FIELD_HEIGHT / 2, 60, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(FIELD_WIDTH / 2, FIELD_HEIGHT / 2, 3, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.fill();

      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.lineWidth = 2;
      ctx.strokeRect(GOAL_WIDTH, 0, FIELD_WIDTH - GOAL_WIDTH * 2, FIELD_HEIGHT);

      const penaltyWidth = 120;
      const penaltyHeight = 250;
      const penaltyY = (FIELD_HEIGHT - penaltyHeight) / 2;
      ctx.strokeRect(GOAL_WIDTH, penaltyY, penaltyWidth, penaltyHeight);
      ctx.strokeRect(FIELD_WIDTH - GOAL_WIDTH - penaltyWidth, penaltyY, penaltyWidth, penaltyHeight);

      const goalYTop = (FIELD_HEIGHT - GOAL_HEIGHT) / 2;

      const goalFlash = matchState.goalAnimation > 0 ? Math.sin(matchState.goalAnimation * 0.3) * 0.3 + 0.7 : 0;

      ctx.fillStyle = matchState.lastGoalTeam === 1 && matchState.goalAnimation > 0
        ? `rgba(255,255,100,${goalFlash})`
        : "rgba(255,255,255,0.15)";
      ctx.fillRect(0, goalYTop, GOAL_WIDTH, GOAL_HEIGHT);
      ctx.strokeStyle = "white";
      ctx.lineWidth = 3;
      ctx.strokeRect(0, goalYTop, GOAL_WIDTH, GOAL_HEIGHT);

      ctx.fillStyle = matchState.lastGoalTeam === 0 && matchState.goalAnimation > 0
        ? `rgba(255,255,100,${goalFlash})`
        : "rgba(255,255,255,0.15)";
      ctx.fillRect(FIELD_WIDTH - GOAL_WIDTH, goalYTop, GOAL_WIDTH, GOAL_HEIGHT);
      ctx.strokeStyle = "white";
      ctx.lineWidth = 3;
      ctx.strokeRect(FIELD_WIDTH - GOAL_WIDTH, goalYTop, GOAL_WIDTH, GOAL_HEIGHT);

      const teamDefs = [teams[team1Index], teams[team2Index]];

      for (const marble of matchState.marbles) {
        const team = teamDefs[marble.teamIndex];
        const r = marble.radius;
        const flagImg = team.countryCode ? getFlagImage(team.countryCode) : null;

        if (flagImg && flagImg.complete && flagImg.naturalWidth > 0) {
          drawCircularFlag(ctx, flagImg, marble.pos.x, marble.pos.y, r);

          if (marble.isGoalkeeper) {
            ctx.beginPath();
            ctx.arc(marble.pos.x, marble.pos.y, r + 3, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(255,255,255,0.85)";
            ctx.lineWidth = 2.5;
            ctx.stroke();

            ctx.fillStyle = "rgba(0,0,0,0.55)";
            ctx.beginPath();
            ctx.arc(marble.pos.x, marble.pos.y, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "rgba(255,255,255,0.95)";
            ctx.font = "bold 6px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("GK", marble.pos.x, marble.pos.y);
          }
        } else {
          ctx.beginPath();
          ctx.arc(marble.pos.x, marble.pos.y, r, 0, Math.PI * 2);

          const gradient = ctx.createRadialGradient(
            marble.pos.x - r * 0.3,
            marble.pos.y - r * 0.3,
            r * 0.1,
            marble.pos.x,
            marble.pos.y,
            r
          );
          gradient.addColorStop(0, "rgba(255,255,255,0.6)");
          gradient.addColorStop(0.4, team.fill);
          gradient.addColorStop(1, team.stroke);
          ctx.fillStyle = gradient;
          ctx.fill();
          ctx.strokeStyle = team.stroke;
          ctx.lineWidth = 1.5;
          ctx.stroke();

          if (marble.isGoalkeeper) {
            ctx.beginPath();
            ctx.arc(marble.pos.x, marble.pos.y, r + 3, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(255,255,255,0.7)";
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          if (team.label || team.flag) {
            ctx.fillStyle = "rgba(255,255,255,0.95)";
            ctx.font = `bold ${marble.isGoalkeeper ? 7 : 6}px sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            const txt = marble.isGoalkeeper ? "GK" : (team.label || "");
            if (txt) ctx.fillText(txt, marble.pos.x, marble.pos.y);
          } else if (marble.isGoalkeeper) {
            ctx.fillStyle = "rgba(255,255,255,0.9)";
            ctx.font = "bold 7px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("GK", marble.pos.x, marble.pos.y);
          }
        }
      }

      const { ball } = matchState;
      ctx.beginPath();
      ctx.arc(ball.pos.x, ball.pos.y, ball.radius, 0, Math.PI * 2);
      const ballGrad = ctx.createRadialGradient(
        ball.pos.x - ball.radius * 0.3,
        ball.pos.y - ball.radius * 0.3,
        ball.radius * 0.1,
        ball.pos.x,
        ball.pos.y,
        ball.radius
      );
      ballGrad.addColorStop(0, "#ffffff");
      ballGrad.addColorStop(0.7, "#e0e0e0");
      ballGrad.addColorStop(1, "#999999");
      ctx.fillStyle = ballGrad;
      ctx.fill();
      ctx.strokeStyle = "#666";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const pentagons = 5;
      for (let i = 0; i < pentagons; i++) {
        const angle = (i / pentagons) * Math.PI * 2 - Math.PI / 2;
        const px = ball.pos.x + Math.cos(angle) * ball.radius * 0.55;
        const py = ball.pos.y + Math.sin(angle) * ball.radius * 0.55;
        ctx.beginPath();
        for (let j = 0; j < 5; j++) {
          const a = angle + (j / 5) * Math.PI * 2;
          const sx = px + Math.cos(a) * ball.radius * 0.2;
          const sy = py + Math.sin(a) * ball.radius * 0.2;
          if (j === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fillStyle = "rgba(0,0,0,0.15)";
        ctx.fill();
      }

      if (matchState.goalAnimation > 0 && matchState.lastGoalTeam !== null) {
        const alpha = matchState.goalAnimation / 60;
        ctx.fillStyle = `rgba(255,255,255,${alpha * 0.3})`;
        ctx.font = `bold ${48 + (1 - alpha) * 20}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("GOAL!", FIELD_WIDTH / 2, FIELD_HEIGHT / 2);
      }

      ctx.restore();
    },
    [matchState, team1Index, team2Index, teams, flagsReady]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = container.getBoundingClientRect();
    const scaleX = rect.width / FIELD_WIDTH;
    const scaleY = rect.height / FIELD_HEIGHT;
    const scale = Math.min(scaleX, scaleY);

    const canvasW = FIELD_WIDTH * scale;
    const canvasH = FIELD_HEIGHT * scale;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = canvasW * dpr;
    canvas.height = canvasH * dpr;
    canvas.style.width = `${canvasW}px`;
    canvas.style.height = `${canvasH}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvasW, canvasH);

    draw(ctx, scale);
  }, [draw]);

  return (
    <div ref={containerRef} className="w-full" style={{ aspectRatio: `${FIELD_WIDTH}/${FIELD_HEIGHT}` }}>
      <canvas ref={canvasRef} className="rounded-lg shadow-xl" />
    </div>
  );
}
