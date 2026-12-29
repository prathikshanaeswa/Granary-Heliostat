import { EnvironmentRenderer } from "./EnvironmentRenderer.js";
import { TileMap } from "./TileMap.js";
import { SunlightSystem } from "./SunlightSystem.js";
import { Collector } from "../entities/Collector.js";
import { AugerHopper } from "../entities/AugerHopper.js";

export class Level {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.tileMap = new TileMap(48);

    this.heliostats = [
      { x: 360, y: 120, angle: 0.78, length: 44 },
      { x: 360, y: 312, angle: -0.78, length: 44 },
      { x: 648, y: 312, angle: -2.35, length: 44 },
    ];

    this.collectors = [
      new Collector(
        [
          { x: 460, y: 168 },
          { x: 680, y: 168 },
        ],
        65
      ),
      new Collector(
        [
          { x: 504, y: 360 },
          { x: 696, y: 360 },
          { x: 696, y: 408 },
          { x: 504, y: 408 },
        ],
        55
      ),
    ];

    this.sunlight = new SunlightSystem(120, 120, 0, 6);
    this.augers = [
      new AugerHopper(264, 264, 20, 2.2, 2.0, 0),
      new AugerHopper(552, 264, 20, 2.2, 2.0, 1.8),
      new AugerHopper(408, 408, 20, 2.0, 2.2, 0.9),
    ];
    this.activeMirror = null;
    this.draggedMirror = null;
    this._alignmentAwarded = false;
  }

  getObstacles() {
    return this.tileMap.getObstacles();
  }

  update(dt, input, player) {
    if (input && player) {
      this._handleMirrorInteraction(dt, input, player);
    }

    for (const c of this.collectors) {
      c.update(dt);
    }

    for (const auger of this.augers) {
      auger.update(dt);
      if (player && auger.checkCollision(player)) {
        player.x = 120;
        player.y = this.height / 2;
        player.vx = 0;
        player.vy = 0;
        const statusEl = document.getElementById("hud-status");
        if (statusEl) statusEl.textContent = "Hazard: Auger Hit!";
      }
    }

    this.sunlight.update(this.getObstacles(), this.heliostats, this.collectors);

    const allPowered = this.collectors.length > 0 && this.collectors.every((c) => c.isPowered);
    if (allPowered && !this._alignmentAwarded && player) {
      this._alignmentAwarded = true;
      player.refundSteps(8);
    } else if (!allPowered) {
      this._alignmentAwarded = false;
    }
  }

  draw(ctx) {
    EnvironmentRenderer.drawSkyAndHorizon(ctx, this.width, this.height);
    this.tileMap.draw(ctx);

    for (const c of this.collectors) {
      c.drawPath(ctx);
    }

    for (const auger of this.augers) {
      auger.draw(ctx);
    }

    this.sunlight.draw(ctx);

    for (const mirror of this.heliostats) {
      EnvironmentRenderer.drawHeliostat(ctx, mirror, mirror === this.activeMirror || mirror === this.draggedMirror);
    }

    for (const c of this.collectors) {
      c.draw(ctx);
    }
  }

  _handleMirrorInteraction(dt, input, player) {
    this.activeMirror = null;
    let bestDist = 56;
    for (const mirror of this.heliostats) {
      const d = Math.hypot(player.x - mirror.x, player.y - mirror.y);
      if (d < bestDist) {
        bestDist = d;
        this.activeMirror = mirror;
      }
    }

    if (this.activeMirror) {
      const rotSpeed = 1.8;
      if (input.isDown("q")) this.activeMirror.angle -= rotSpeed * dt;
      if (input.isDown("e")) this.activeMirror.angle += rotSpeed * dt;
    }

    if (input.pointer.isDown) {
      if (!this.draggedMirror) {
        for (const mirror of this.heliostats) {
          if (Math.hypot(input.pointer.x - mirror.x, input.pointer.y - mirror.y) < 34) {
            this.draggedMirror = mirror;
            break;
          }
        }
      }
      if (this.draggedMirror) {
        this.draggedMirror.angle = Math.atan2(
          input.pointer.y - this.draggedMirror.y,
          input.pointer.x - this.draggedMirror.x
        );
      }
    } else {
      this.draggedMirror = null;
    }
  }

  _drawCollector(ctx, c) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
    ctx.fillStyle = c.isLit ? "#f7d77c" : "#3a2c1e";
    if (c.isLit) {
      ctx.shadowColor = "#e8b84b";
      ctx.shadowBlur = 18;
    }
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = c.isLit ? "#fff4cc" : "#8b6b43";
    ctx.stroke();
    ctx.restore();
  }
}
