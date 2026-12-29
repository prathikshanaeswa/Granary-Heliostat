import { EnvironmentRenderer } from "./EnvironmentRenderer.js";
import { TileMap } from "./TileMap.js";
import { SunlightSystem } from "./SunlightSystem.js";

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
      { x: 520, y: 168, minX: 460, maxX: 680, speed: 65, dir: 1, radius: 16, isLit: false },
    ];

    this.sunlight = new SunlightSystem(120, 120, 0, 6);
  }

  getObstacles() {
    return this.tileMap.getObstacles();
  }

  update(dt) {
    for (const c of this.collectors) {
      c.x += c.speed * c.dir * dt;
      if (c.x >= c.maxX) {
        c.x = c.maxX;
        c.dir = -1;
      } else if (c.x <= c.minX) {
        c.x = c.minX;
        c.dir = 1;
      }
    }

    this.sunlight.update(this.getObstacles(), this.heliostats, this.collectors);
  }

  draw(ctx) {
    EnvironmentRenderer.drawSkyAndHorizon(ctx, this.width, this.height);
    this.tileMap.draw(ctx);
    this.sunlight.draw(ctx);

    for (const mirror of this.heliostats) {
      EnvironmentRenderer.drawHeliostat(ctx, mirror);
    }

    for (const c of this.collectors) {
      this._drawCollector(ctx, c);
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
