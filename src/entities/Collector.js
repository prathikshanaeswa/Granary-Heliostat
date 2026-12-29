import { Entity } from "./Entity.js";

export class Collector extends Entity {
  constructor(waypoints, speed = 60, radius = 16) {
    const start = waypoints[0] || { x: 0, y: 0 };
    super(start.x, start.y, radius);
    this.waypoints = waypoints;
    this.speed = speed;
    this.targetIndex = 1 % Math.max(1, waypoints.length);
    this.isLit = false;
    this.charge = 0; // 0..1 continuous sunlight power
  }

  get isPowered() {
    return this.isLit && this.charge > 0.15;
  }

  update(dt) {
    if (this.waypoints.length >= 2) {
      const target = this.waypoints[this.targetIndex];
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= this.speed * dt) {
        this.x = target.x;
        this.y = target.y;
        this.targetIndex = (this.targetIndex + 1) % this.waypoints.length;
      } else if (dist > 0) {
        this.x += (dx / dist) * this.speed * dt;
        this.y += (dy / dist) * this.speed * dt;
      }
    }

    if (this.isLit) {
      this.charge = Math.min(1, this.charge + 0.9 * dt);
    } else {
      this.charge = Math.max(0, this.charge - 0.6 * dt);
    }
  }

  drawPath(ctx) {
    if (this.waypoints.length < 2) return;
    ctx.save();
    ctx.strokeStyle = "rgba(232, 184, 75, 0.18)";
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(this.waypoints[0].x, this.waypoints[0].y);
    for (let i = 1; i < this.waypoints.length; i++) {
      ctx.lineTo(this.waypoints[i].x, this.waypoints[i].y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  draw(ctx) {
    ctx.save();

    // Base collector body
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    if (this.isLit) {
      ctx.fillStyle = "#f7d77c";
      ctx.shadowColor = "#e8b84b";
      ctx.shadowBlur = 20;
    } else {
      ctx.fillStyle = "#2b2117";
    }
    ctx.fill();

    // Outer rim
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = this.isLit ? "#fff4cc" : "#6e5539";
    ctx.stroke();

    // Continuous power charge arc
    if (this.charge > 0.02) {
      ctx.beginPath();
      ctx.arc(
        this.x,
        this.y,
        this.radius + 5,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * this.charge
      );
      ctx.strokeStyle = this.isPowered ? "#fff4cc" : "#e8b84b";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    ctx.restore();
  }
}
