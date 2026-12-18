function normalizeAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

export class Guard {
  constructor({
    waypoints = [],
    speed = 75,
    visionRange = 150,
    visionAngle = Math.PI / 3,
    turnSpeed = 6,
  }) {
    this.waypoints = waypoints;
    this.speed = speed;
    this.visionRange = visionRange;
    this.visionAngle = visionAngle;
    this.turnSpeed = turnSpeed;

    this.currentWaypoint = 0;
    const start = this.waypoints[0] || { x: 0, y: 0 };
    this.x = start.x;
    this.y = start.y;
    this.radius = 12;

    const next = this.waypoints[1] || start;
    this.angle = Math.atan2(next.y - start.y, next.x - start.x);
  }

  update(dt) {
    if (this.waypoints.length < 2) {
      return;
    }

    const targetIndex = (this.currentWaypoint + 1) % this.waypoints.length;
    const target = this.waypoints[targetIndex];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 0.001) {
      const targetAngle = Math.atan2(dy, dx);
      const diff = normalizeAngle(targetAngle - this.angle);
      const maxTurn = this.turnSpeed * dt;
      if (Math.abs(diff) <= maxTurn) {
        this.angle = targetAngle;
      } else {
        this.angle = normalizeAngle(this.angle + Math.sign(diff) * maxTurn);
      }
    }

    const step = this.speed * dt;
    if (dist <= step) {
      this.x = target.x;
      this.y = target.y;
      this.currentWaypoint = targetIndex;
    } else {
      this.x += (dx / dist) * step;
      this.y += (dy / dist) * step;
    }
  }

  render(ctx) {
    ctx.save();

    // Directional vision cone
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.arc(
      this.x,
      this.y,
      this.visionRange,
      this.angle - this.visionAngle / 2,
      this.angle + this.visionAngle / 2
    );
    ctx.closePath();
    ctx.fillStyle = "rgba(244, 63, 94, 0.16)";
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 63, 94, 0.35)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Guard body
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#f43f5e";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffe4e6";
    ctx.stroke();

    // Facing indicator
    const tipX = this.x + Math.cos(this.angle) * (this.radius + 5);
    const tipY = this.y + Math.sin(this.angle) * (this.radius + 5);
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(tipX, tipY);
    ctx.strokeStyle = "#ffe4e6";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }
}
