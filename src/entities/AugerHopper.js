import { Entity } from "./Entity.js";

export class AugerHopper extends Entity {
  constructor(x, y, radius = 20, activeDuration = 2.2, inactiveDuration = 2.0, phaseOffset = 0) {
    super(x, y, radius);
    this.activeDuration = activeDuration;
    this.inactiveDuration = inactiveDuration;
    this.cycleLength = activeDuration + inactiveDuration;
    this.timer = phaseOffset % this.cycleLength;
    this.spinAngle = 0;
    this.jamTimer = 0;
  }

  get isActive() {
    return this.jamTimer <= 0 && this.timer < this.activeDuration;
  }

  get isWarning() {
    return this.jamTimer <= 0 && !this.isActive && this.cycleLength - this.timer <= 0.45;
  }

  jam(duration = 2.5) {
    this.jamTimer = duration;
  }

  update(dt) {
    if (this.jamTimer > 0) {
      this.jamTimer = Math.max(0, this.jamTimer - dt);
      return;
    }
    this.timer = (this.timer + dt) % this.cycleLength;
    if (this.isActive) {
      this.spinAngle += 9 * dt;
    } else if (this.isWarning) {
      this.spinAngle += 2.5 * dt;
    }
  }

  checkCollision(player) {
    if (!this.isActive) return false;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const minDist = player.radius + this.radius - 3;
    return dx * dx + dy * dy < minDist * minDist;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Hopper pit base
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.isActive ? "#3b1712" : "#1f1812";
    ctx.fill();

    // Hazard / safe rim
    ctx.lineWidth = 2.5;
    if (this.isActive) {
      ctx.strokeStyle = "#e85d3f";
      ctx.shadowColor = "#e85d3f";
      ctx.shadowBlur = 14;
    } else if (this.isWarning) {
      ctx.strokeStyle = "#e8b84b";
    } else {
      ctx.strokeStyle = "#5c4730";
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Auger blades
    ctx.rotate(this.spinAngle);
    ctx.strokeStyle = this.isActive ? "#f7a072" : "#6e5539";
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(this.radius - 5, 0);
      ctx.stroke();
    }

    // Center hub
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = this.isActive ? "#fff4cc" : "#8b6b43";
    ctx.fill();

    ctx.restore();
  }
}
