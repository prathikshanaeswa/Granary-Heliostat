import { EnvironmentRenderer } from "./EnvironmentRenderer.js";
import { TileMap } from "./TileMap.js";
import { SunlightSystem } from "./SunlightSystem.js";
import { Collector } from "../entities/Collector.js";
import { AugerHopper } from "../entities/AugerHopper.js";
import { sound } from "../core/SoundManager.js";

export class Level {
  constructor(width, height, levelNumber = 1) {
    this.width = width;
    this.height = height;
    this.levelNumber = levelNumber;
    this.tileMap = new TileMap(48, levelNumber);

    if (levelNumber === 1) {
      // Simple Tutorial: 2 mirrors, 1 slow moving collector, no auger hazards
      this.heliostats = [
        { x: 312, y: 120, angle: 0.55, length: 48 },
        { x: 312, y: 312, angle: -0.78, length: 48 },
      ];
      this.collectors = [
        new Collector(
          [
            { x: 480, y: 312 },
            { x: 672, y: 312 },
          ],
          45
        ),
      ];
      this.augers = [];
    } else {
      // Level 2: Split lanes, 4 mirrors, dual faster collectors, tighter timing
      this.heliostats = [
        { x: 432, y: 120, angle: 0.78, length: 44 },
        { x: 432, y: 384, angle: -0.78, length: 44 },
        { x: 720, y: 120, angle: 2.35, length: 44 },
        { x: 720, y: 384, angle: -2.35, length: 44 },
      ];
      this.collectors = [
        new Collector(
          [
            { x: 480, y: 120 },
            { x: 672, y: 120 },
          ],
          75
        ),
        new Collector(
          [
            { x: 480, y: 384 },
            { x: 672, y: 384 },
          ],
          70
        ),
      ];
      this.augers = [
        new AugerHopper(432, 264, 20, 2.0, 1.6, 0),
        new AugerHopper(624, 336, 20, 2.0, 1.6, 1.2),
      ];
    }

    this.sunlight = new SunlightSystem(120, 120, 0, 6);
    this.activeMirror = null;
    this.draggedMirror = null;
    this.hoveredItem = null;
    this.feedbackRipples = [];
    this._alignmentAwarded = false;
    this.winHoldTimer = 0;
    this.requiredHoldDuration = levelNumber === 1 ? 1.5 : 2.0;
    this.isComplete = false;
  }

  getObstacles() {
    return this.tileMap.getObstacles();
  }

  update(dt, input, player) {
    if (input && player) {
      this._handleMirrorInteraction(dt, input, player);
    }

    for (const mirror of this.heliostats) {
      if (mirror.displayAngle === undefined) mirror.displayAngle = mirror.angle;
      mirror.displayAngle += (mirror.angle - mirror.displayAngle) * Math.min(1, 16 * dt);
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
        sound.playHazard();
      }
    }

    this.sunlight.update(this.getObstacles(), this.heliostats, this.collectors, dt);

    const allPowered = this.collectors.length > 0 && this.collectors.every((c) => c.isPowered);
    if (allPowered) {
      this.winHoldTimer += dt;
      if (this.winHoldTimer >= this.requiredHoldDuration) {
        this.isComplete = true;
      }
      if (!this._alignmentAwarded && player) {
        this._alignmentAwarded = true;
        player.refundSteps(8);
        sound.playAlignment();
      }
    } else {
      this.winHoldTimer = Math.max(0, this.winHoldTimer - dt * 0.5);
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

    this._drawRipples(ctx);
    this._drawInteractionTooltip(ctx);
    if (this.winHoldTimer > 0 && !this.isComplete) {
      this._drawHoldProgress(ctx);
    }
    if (this.levelNumber === 1) {
      this._drawTutorialHint(ctx);
    }
  }

  _drawHoldProgress(ctx) {
    const pct = Math.min(1, this.winHoldTimer / this.requiredHoldDuration);
    const barW = 200;
    const barH = 10;
    const bx = (this.width - barW) / 2;
    const by = 14;

    ctx.save();
    ctx.fillStyle = "rgba(17, 13, 9, 0.82)";
    ctx.fillRect(bx - 4, by - 4, barW + 8, barH + 8);
    ctx.fillStyle = "#e8b84b";
    ctx.fillRect(bx, by, barW * pct, barH);
    ctx.strokeStyle = "#fff4cc";
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, barW, barH);
    ctx.restore();
  }

  _drawTutorialHint(ctx) {
    const text = this._alignmentAwarded
      ? "Collector Powered! +8 Steps Refunded"
      : "Tutorial: Rotate mirrors (Q/E or Drag) to bounce sunlight onto the moving collector";
    ctx.save();
    ctx.font = "500 12px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(17, 13, 9, 0.78)";
    ctx.fillRect(this.width / 2 - 270, this.height - 34, 540, 24);
    ctx.fillStyle = this._alignmentAwarded ? "#fff4cc" : "#e8b84b";
    ctx.fillText(text, this.width / 2, this.height - 18);
    ctx.restore();
  }

  _spawnRipple(x, y) {
    this.feedbackRipples.push({ x, y, radius: 10, alpha: 0.85 });
  }

  _drawRipples(ctx) {
    for (let i = this.feedbackRipples.length - 1; i >= 0; i--) {
      const r = this.feedbackRipples[i];
      r.radius += 55 * 0.016;
      r.alpha -= 0.03;
      if (r.alpha <= 0) {
        this.feedbackRipples.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = `rgba(247, 215, 124, ${r.alpha.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawInteractionTooltip(ctx) {
    const target = this.hoveredItem || (this.activeMirror ? { obj: this.activeMirror, label: "Q / E or Drag: Rotate" } : null);
    if (!target) return;

    const { x, y } = target.obj;
    ctx.save();
    ctx.font = "600 11px 'Plus Jakarta Sans', system-ui, sans-serif";
    const textW = ctx.measureText(target.label).width;
    const padX = 8;
    const boxW = textW + padX * 2;
    const boxH = 22;
    const bx = Math.max(8, Math.min(this.width - boxW - 8, x - boxW / 2));
    const by = Math.max(8, y - 42);

    ctx.fillStyle = "rgba(17, 13, 9, 0.88)";
    ctx.strokeStyle = "rgba(232, 184, 75, 0.6)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f7d77c";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(target.label, bx + boxW / 2, by + boxH / 2);
    ctx.restore();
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
      if (input.isDown("q")) {
        this.activeMirror.angle -= rotSpeed * dt;
        sound.playMirrorRotate();
      }
      if (input.isDown("e")) {
        this.activeMirror.angle += rotSpeed * dt;
        sound.playMirrorRotate();
      }
    }

    // Hover detection for mirrors, augers, and collectors
    this.hoveredItem = null;
    const px = input.pointer.x;
    const py = input.pointer.y;

    for (const mirror of this.heliostats) {
      if (Math.hypot(px - mirror.x, py - mirror.y) < 30) {
        this.hoveredItem = { obj: mirror, label: "Drag / Q·E: Rotate Mirror" };
        break;
      }
    }
    if (!this.hoveredItem) {
      for (const auger of this.augers) {
        if (Math.hypot(px - auger.x, py - auger.y) < auger.radius + 10) {
          this.hoveredItem = { obj: auger, label: auger.jamTimer > 0 ? "Auger Jammed" : "Click / F: Jam Auger" };
          break;
        }
      }
    }

    // Update cursor feedback
    input.canvas.style.cursor = this.draggedMirror ? "grabbing" : this.hoveredItem ? "pointer" : "default";

    // Keyboard 'F' to jam nearby auger
    if (input.isDown("f")) {
      for (const auger of this.augers) {
        if (Math.hypot(player.x - auger.x, player.y - auger.y) < 64 && auger.jamTimer <= 0) {
          auger.jam(2.5);
          this._spawnRipple(auger.x, auger.y);
        }
      }
    }

    if (input.pointer.isDown) {
      if (!this.draggedMirror) {
        for (const mirror of this.heliostats) {
          if (Math.hypot(px - mirror.x, py - mirror.y) < 34) {
            this.draggedMirror = mirror;
            this._spawnRipple(mirror.x, mirror.y);
            break;
          }
        }
        if (!this.draggedMirror) {
          for (const auger of this.augers) {
            if (Math.hypot(px - auger.x, py - auger.y) < auger.radius + 10 && auger.jamTimer <= 0) {
              auger.jam(2.5);
              this._spawnRipple(auger.x, auger.y);
              break;
            }
          }
        }
      }
      if (this.draggedMirror) {
        this.draggedMirror.angle = Math.atan2(py - this.draggedMirror.y, px - this.draggedMirror.x);
        sound.playMirrorRotate();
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
