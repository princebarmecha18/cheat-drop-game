import { CONFIG, TILE_SIZE } from "../config.ts";
import type { Theme } from "./types.ts";

/** The original dark-blue look: flat shapes and text badges. */
export const classicTheme: Theme = {
  id: "classic",
  label: "Classic",
  description: "The original dots, red cones and status labels.",

  drawCone(ctx, t, dimmed) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(t.conePoly[0].x * TILE_SIZE, t.conePoly[0].y * TILE_SIZE);
    for (let i = 1; i < t.conePoly.length; i++) {
      ctx.lineTo(t.conePoly[i].x * TILE_SIZE, t.conePoly[i].y * TILE_SIZE);
    }
    ctx.closePath();

    if (dimmed) {
      ctx.fillStyle = "rgba(148, 163, 184, 0.16)";
      ctx.strokeStyle = "rgba(203, 213, 225, 0.35)";
    } else {
      ctx.fillStyle = "rgba(239, 68, 68, 0.26)";
      ctx.strokeStyle = "rgba(248, 113, 113, 0.65)";
    }
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  },

  drawFriend(ctx, game) {
    const fx = game.friend.x * TILE_SIZE;
    const fy = game.friend.y * TILE_SIZE;
    ctx.beginPath();
    ctx.arc(fx, fy, 12, 0, Math.PI * 2);
    ctx.fillStyle = game.friend.receiveTimer > 0 ? "#fde047" : "#38bdf8";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    if (game.friend.receiveTimer > 0) {
      const prog = 1 - game.friend.receiveTimer / Math.max(0.01, CONFIG.receiveExposureTime);
      ctx.beginPath();
      ctx.arc(fx, fy, 20, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  },

  drawTeacher(ctx, t, game) {
    const tx = t.x * TILE_SIZE;
    const ty = t.y * TILE_SIZE;
    const rPx = t.radius * TILE_SIZE;

    if (t.flashTimer > 0) {
      ctx.beginPath();
      ctx.arc(tx, ty, rPx + 10 * (t.flashTimer / 0.65), 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(251, 191, 36, 0.9)";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(tx, ty, rPx, 0, Math.PI * 2);
    ctx.fillStyle =
      t.state === "Alerted"
        ? "#ef4444"
        : t.state === "Cooldown"
        ? "#94a3b8"
        : t.role === "corridor"
        ? "#ea580c"
        : "#dc2626";
    ctx.fill();
    ctx.strokeStyle = t.role === "corridor" ? "#fed7aa" : "#fef2f2";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx + Math.cos(t.facing) * (rPx + 7), ty + Math.sin(t.facing) * (rPx + 7));
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 10px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(t.name, tx, ty);
    ctx.textBaseline = "alphabetic";

    let badge = "PATROL";
    let badgeColor = "#fca5a5";
    if (t.state === "Alerted") {
      badge = "! ALERTED";
      badgeColor = "#f87171";
    } else if (t.state === "Investigate") {
      badge = `? INVESTIGATE ${Math.ceil(t.stateTimer)}s`;
      badgeColor = "#facc15";
    } else if (t.state === "Cooldown") {
      badge = `~ COOLDOWN ${t.stateTimer.toFixed(1)}s`;
      badgeColor = "#cbd5e1";
    } else if (t.state === "Return") {
      badge = "RETURN";
      badgeColor = "#93c5fd";
    } else if (t.state === "Entering") {
      badge = "TAG IN";
      badgeColor = "#fb923c";
    } else if (t.state === "Exiting") {
      badge = "EXITING";
      badgeColor = "#94a3b8";
    }

    // Freeze cooldown glasses bob while paused using game.elapsed
    if (t.state === "Cooldown") {
      ctx.save();
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.5;
      const gy = ty - rPx - 22 + Math.sin(game.elapsed * 8) * 1.5;
      ctx.strokeRect(tx - 9, gy - 3, 7, 5);
      ctx.strokeRect(tx + 2, gy - 3, 7, 5);
      ctx.beginPath();
      ctx.moveTo(tx - 2, gy);
      ctx.lineTo(tx + 2, gy);
      ctx.stroke();
      ctx.restore();
    }

    ctx.font = "700 10px Inter, sans-serif";
    const textW = ctx.measureText(badge).width + 10;
    const labelY = t.state === "Cooldown" ? ty - rPx - 36 : ty - rPx - 18;
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.beginPath();
    ctx.roundRect(tx - textW / 2, labelY - 9, textW, 14, 4);
    ctx.fill();
    ctx.fillStyle = badgeColor;
    ctx.textAlign = "center";
    ctx.fillText(badge, tx, labelY + 1.5);
  },

  drawPlayer(ctx, game) {
    const p = game.player;
    ctx.beginPath();
    ctx.arc(p.x * TILE_SIZE, p.y * TILE_SIZE, p.radius * TILE_SIZE, 0, Math.PI * 2);
    ctx.fillStyle = "#22c55e";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
};
