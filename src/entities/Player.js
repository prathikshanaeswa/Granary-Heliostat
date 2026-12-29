import { Entity } from "./Entity.js";
import { clamp } from "../utils/math.js";
import { sound } from "../core/SoundManager.js";

export class Player extends Entity {
  constructor(x, y) {
    super(x, y, 14);
    this.maxSpeed = 220;
    this.accel = 14;
    this.isHidden = true;
    this.facingX = 1;
    this.facingY = 0;
    this.animTime = 0;
    this.isMoving = false;
    this.stepsRemaining = 25;
    this._stepAccum = 0;
    this._stepDistance = 48; // 1 tile = 1 step
    this._syncStepsHUD();
  }

  refundSteps(amount) {
    this.stepsRemaining += amount;
    this._syncStepsHUD();
  }

  _syncStepsHUD() {
    const el = document.getElementById("hud-steps");
    if (el) {
      el.textContent = `Steps: ${this.stepsRemaining}`;
    }
  }

  update(dt, input, level) {
    const move = input.getMovementVector();
    const wantsMove = move.x !== 0 || move.y !== 0;

    if (this.stepsRemaining <= 0) {
      this.isMoving = false;
      this.vx = 0;
      this.vy = 0;
      this.animTime += dt;
      return;
    }

    this.isMoving = wantsMove;

    if (this.isMoving) {
      this.facingX = move.x;
      this.facingY = move.y;
    }

    const targetVx = move.x * this.maxSpeed;
    const targetVy = move.y * this.maxSpeed;
    const blend = Math.min(1, this.accel * dt);

    this.vx += (targetVx - this.vx) * blend;
    this.vy += (targetVy - this.vy) * blend;

    if (Math.abs(this.vx) < 1) this.vx = 0;
    if (Math.abs(this.vy) < 1) this.vy = 0;

    this.animTime += dt;

    const obstacles = level.getObstacles();

    const prevX = this.x;
    const prevY = this.y;

    // Move & resolve X axis
    this.x = clamp(this.x + this.vx * dt, this.radius, level.width - this.radius);
    this._resolveCollisions(obstacles, "x");

    // Move & resolve Y axis
    this.y = clamp(this.y + this.vy * dt, this.radius, level.height - this.radius);
    this._resolveCollisions(obstacles, "y");

    const movedDist = Math.hypot(this.x - prevX, this.y - prevY);
    if (movedDist > 0) {
      this._stepAccum += movedDist;
      while (this._stepAccum >= this._stepDistance && this.stepsRemaining > 0) {
        this._stepAccum -= this._stepDistance;
        this.stepsRemaining -= 1;
        sound.playStep();
        this._syncStepsHUD();
      }
    }
  }

  _resolveCollisions(obstacles, axis) {
    for (const rect of obstacles) {
      const closestX = clamp(this.x, rect.x, rect.x + rect.w);
      const closestY = clamp(this.y, rect.y, rect.y + rect.h);
      const dx = this.x - closestX;
      const dy = this.y - closestY;

      if (dx * dx + dy * dy < this.radius * this.radius) {
        if (axis === "x") {
          if (this.vx > 0) this.x = rect.x - this.radius;
          else if (this.vx < 0) this.x = rect.x + rect.w + this.radius;
          this.vx = 0;
        } else {
          if (this.vy > 0) this.y = rect.y - this.radius;
          else if (this.vy < 0) this.y = rect.y + rect.h + this.radius;
          this.vy = 0;
        }
      }
    }
  }

  draw(ctx) {
    const bob = this.isMoving
      ? Math.abs(Math.sin(this.animTime * 11)) * 3.5
      : Math.sin(this.animTime * 3) * 1.4;
    const stride = this.isMoving ? Math.sin(this.animTime * 11) * 5 : 0;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, this.radius - 2, this.radius * 0.85, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated feet when walking
    ctx.fillStyle = "#2b2117";
    ctx.beginPath();
    ctx.arc(-5 + stride * 0.5, this.radius - 3, 3.5, 0, Math.PI * 2);
    ctx.arc(5 - stride * 0.5, this.radius - 3, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Cloak / body
    ctx.translate(0, -bob);
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.isHidden ? "#4d6b88" : "#e8b84b";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#f5ecdc";
    ctx.stroke();

    // Directional hood/visor indicator
    const dirLen = Math.hypot(this.facingX, this.facingY) || 1;
    const lookX = (this.facingX / dirLen) * 6;
    const lookY = (this.facingY / dirLen) * 6;
    ctx.fillStyle = "#f7d77c";
    ctx.beginPath();
    ctx.arc(lookX, lookY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
