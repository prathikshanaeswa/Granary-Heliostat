import { Entity } from "./Entity.js";
import { clamp } from "../utils/math.js";

export class Player extends Entity {
  constructor(x, y) {
    super(x, y, 14);
    this.speed = 210;
    this.isHidden = true;
  }

  update(dt, input, level) {
    const move = input.getMovementVector();
    this.vx = move.x * this.speed;
    this.vy = move.y * this.speed;

    this.x = clamp(this.x + this.vx * dt, this.radius, level.width - this.radius);
    this.y = clamp(this.y + this.vy * dt, this.radius, level.height - this.radius);
  }

  draw(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.isHidden ? "#5c7a99" : "#f5b942";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#f2e8d5";
    ctx.stroke();
    ctx.restore();
  }
}
