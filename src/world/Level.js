import { EnvironmentRenderer } from "./EnvironmentRenderer.js";
import { TileMap } from "./TileMap.js";

export class Level {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.tileMap = new TileMap(48);

    this.heliostats = [
      { x: 360, y: 120, angle: 0.35 },
      { x: 648, y: 264, angle: -2.65 },
    ];
  }

  getObstacles() {
    return this.tileMap.getObstacles();
  }

  update(_dt) {}

  draw(ctx) {
    EnvironmentRenderer.drawSkyAndHorizon(ctx, this.width, this.height);
    this.tileMap.draw(ctx);

    for (const mirror of this.heliostats) {
      EnvironmentRenderer.drawHeliostat(ctx, mirror);
    }
  }
}
