import { EnvironmentRenderer } from "./EnvironmentRenderer.js";

export class Level {
  constructor(width, height) {
    this.width = width;
    this.height = height;

    this.terraces = [
      { x: 0, y: 450, w: width, h: 90 },
      { x: 80, y: 340, w: 320, h: 110 },
      { x: 520, y: 300, w: 360, h: 150 },
      { x: 240, y: 220, w: 240, h: 120 },
    ];

    this.silos = [
      { x: 110, y: 170, w: 74, h: 170 },
      { x: 760, y: 120, w: 86, h: 180 },
    ];

    this.chutes = [
      { x1: 184, y1: 230, x2: 260, y2: 280 },
      { x1: 480, y1: 250, x2: 545, y2: 315 },
    ];

    this.heliostats = [
      { x: 350, y: 202, angle: -0.22 },
      { x: 640, y: 282, angle: -2.75 },
    ];

    // Solid obstacles (silos + raised terrace walls)
    this.obstacles = [
      ...this.silos.map((s) => ({ x: s.x, y: s.y, w: s.w, h: s.h })),
      { x: 80, y: 340, w: 320, h: 110 },
      { x: 520, y: 300, w: 360, h: 150 },
      { x: 240, y: 220, w: 240, h: 120 },
    ];
  }

  getObstacles() {
    return this.obstacles;
  }

  update(_dt) {}

  draw(ctx) {
    EnvironmentRenderer.drawSkyAndHorizon(ctx, this.width, this.height);

    for (const silo of this.silos) {
      EnvironmentRenderer.drawSilo(ctx, silo);
    }

    for (const chute of this.chutes) {
      EnvironmentRenderer.drawChute(ctx, chute);
    }

    EnvironmentRenderer.drawTerraces(ctx, this.terraces);

    for (const mirror of this.heliostats) {
      EnvironmentRenderer.drawHeliostat(ctx, mirror);
    }
  }
}
