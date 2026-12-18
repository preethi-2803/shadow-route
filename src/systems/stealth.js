import { CONFIG } from "../config.js";
import { Guard } from "../entities/guard.js";

export function parseLevel(levelData) {
  const tile = CONFIG.TILE_SIZE;
  const walls = [];
  const shadows = [];
  const lights = [];
  const pickups = [];
  let spawn = { x: tile * 1.5, y: tile * 1.5 };
  let exit = { x: tile * 22, y: tile * 1, w: tile, h: tile };

  levelData.grid.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      const rect = { x: c * tile, y: r * tile, w: tile, h: tile };

      if (ch === "#") {
        walls.push(rect);
      } else if (ch === "S") {
        shadows.push(rect);
      } else if (ch === "P") {
        shadows.push(rect);
        spawn = { x: rect.x + tile / 2, y: rect.y + tile / 2 };
      } else if (ch === "E") {
        exit = rect;
        lights.push(rect);
      } else if (ch === "C") {
        lights.push(rect);
        pickups.push({ ...rect, collected: false });
      } else {
        lights.push(rect);
      }
    }
  });

  const guards = (levelData.guards || []).map(
    (g) =>
      new Guard({
        speed: g.speed,
        visionRange: g.visionRange,
        visionAngle: g.visionAngle,
        waypoints: g.waypoints.map((wp) => ({
          x: wp.col * tile + tile / 2,
          y: wp.row * tile + tile / 2,
        })),
      })
  );

  return {
    id: levelData.id,
    name: levelData.name,
    parTime: levelData.parTime,
    cloakCharges: levelData.cloakCharges,
    walls,
    shadows,
    lights,
    pickups,
    guards,
    spawn,
    exit,
  };
}

export function isPlayerInShadow(player, shadows) {
  return shadows.some(
    (s) =>
      player.x >= s.x &&
      player.x <= s.x + s.w &&
      player.y >= s.y &&
      player.y <= s.y + s.h
  );
}

export function isPointInVisionCone(guard, px, py) {
  const dx = px - guard.x;
  const dy = py - guard.y;
  const dist = Math.hypot(dx, dy);
  if (dist > guard.visionRange) {
    return false;
  }

  let angleDiff = Math.atan2(dy, dx) - guard.angle;
  while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
  while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

  return Math.abs(angleDiff) <= guard.visionAngle / 2;
}

export function isPlayerDetected(player, guards, shadows) {
  if (player.cloakActive || isPlayerInShadow(player, shadows)) {
    return false;
  }
  return guards.some((guard) => isPointInVisionCone(guard, player.x, player.y));
}

export function checkCloakPickups(player, pickups) {
  for (const p of pickups) {
    if (p.collected) continue;
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;
    if (Math.hypot(player.x - cx, player.y - cy) <= player.radius + 10) {
      p.collected = true;
      player.addCloakCharge(1);
    }
  }
}

export function updateSuspicion(currentSuspicion, detected, dt, riseRate = 65, fallRate = 35) {
  const next = detected
    ? currentSuspicion + riseRate * dt
    : currentSuspicion - fallRate * dt;
  return Math.max(0, Math.min(100, next));
}

export function isPlayerAtExit(player, exit) {
  const closestX = Math.max(exit.x, Math.min(player.x, exit.x + exit.w));
  const closestY = Math.max(exit.y, Math.min(player.y, exit.y + exit.h));
  const dx = player.x - closestX;
  const dy = player.y - closestY;
  return dx * dx + dy * dy <= player.radius * player.radius;
}

export function renderLevel(ctx, parsedLevel) {
  // Lit walkable floor
  ctx.fillStyle = "rgba(30, 41, 59, 0.45)";
  for (const l of parsedLevel.lights) {
    ctx.fillRect(l.x, l.y, l.w, l.h);
  }

  // Safe shadow zones
  ctx.fillStyle = "rgba(2, 6, 23, 0.88)";
  ctx.strokeStyle = "rgba(56, 189, 248, 0.12)";
  ctx.lineWidth = 1;
  for (const s of parsedLevel.shadows) {
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.strokeRect(s.x + 1, s.y + 1, s.w - 2, s.h - 2);
  }

  // Walls
  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1;
  for (const w of parsedLevel.walls) {
    ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.strokeRect(w.x, w.y, w.w, w.h);
  }

  // Cloak pickups
  for (const p of parsedLevel.pickups || []) {
    if (p.collected) continue;
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
    ctx.fill();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Extraction exit
  const { exit } = parsedLevel;
  ctx.fillStyle = "rgba(52, 211, 153, 0.22)";
  ctx.strokeStyle = "#34d399";
  ctx.lineWidth = 2;
  ctx.fillRect(exit.x + 3, exit.y + 3, exit.w - 6, exit.h - 6);
  ctx.strokeRect(exit.x + 3, exit.y + 3, exit.w - 6, exit.h - 6);
}
