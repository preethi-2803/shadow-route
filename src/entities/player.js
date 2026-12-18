import { CONFIG } from "../config.js";

export class Player {
  constructor(x = 80, y = 80) {
    this.x = x;
    this.y = y;
    this.radius = 12;
    this.speed = 210; // pixels per second
  }

  reset(x = 80, y = 80) {
    this.x = x;
    this.y = y;
  }

  update(dt, keys, walls = []) {
    let dx = 0;
    let dy = 0;

    if (keys.has("w") || keys.has("arrowup")) dy -= 1;
    if (keys.has("s") || keys.has("arrowdown")) dy += 1;
    if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
    if (keys.has("d") || keys.has("arrowright")) dx += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    const stepX = dx * this.speed * dt;
    const stepY = dy * this.speed * dt;

    // Axis-separated movement for smooth wall sliding
    this.x += stepX;
    this.clampToBounds();
    this.resolveWallCollisions(walls, "x");

    this.y += stepY;
    this.clampToBounds();
    this.resolveWallCollisions(walls, "y");
  }

  clampToBounds() {
    this.x = Math.max(this.radius, Math.min(CONFIG.CANVAS_WIDTH - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(CONFIG.CANVAS_HEIGHT - this.radius, this.y));
  }

  resolveWallCollisions(walls, axis) {
    for (const wall of walls) {
      const closestX = Math.max(wall.x, Math.min(this.x, wall.x + wall.w));
      const closestY = Math.max(wall.y, Math.min(this.y, wall.y + wall.h));
      const distX = this.x - closestX;
      const distY = this.y - closestY;

      if (distX * distX + distY * distY < this.radius * this.radius) {
        if (axis === "x") {
          if (this.x < wall.x + wall.w / 2) {
            this.x = wall.x - this.radius;
          } else {
            this.x = wall.x + wall.w + this.radius;
          }
        } else {
          if (this.y < wall.y + wall.h / 2) {
            this.y = wall.y - this.radius;
          } else {
            this.y = wall.y + wall.h + this.radius;
          }
        }
      }
    }
  }

  render(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#38bdf8";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#e0f2fe";
    ctx.stroke();
    ctx.restore();
  }
}
