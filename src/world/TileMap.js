export const TILE = {
  PATH: 0,
  WALL: 1,
  SILO: 2,
  CHUTE: 3,
  OBSTACLE: 4,
};

export class TileMap {
  constructor(tileSize = 48, levelNumber = 1) {
    this.tileSize = tileSize;
    // 20 columns x 11 rows (960 x 528)
    if (levelNumber === 2) {
      // Split-lane layout: upper & lower lanes separated by central silo/wall divider
      this.grid = [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 1],
        [1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 1],
        [1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 1],
        [1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 2, 2, 3, 1, 0, 0, 1, 3, 2, 2, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 1],
        [1, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      ];
    } else {
      this.grid = [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 2, 2, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 2, 2, 0, 1],
        [1, 0, 4, 0, 2, 2, 3, 0, 0, 1, 1, 0, 0, 0, 0, 3, 2, 2, 0, 1],
        [1, 0, 0, 0, 0, 0, 3, 0, 0, 1, 1, 0, 0, 4, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1],
        [1, 0, 0, 1, 1, 0, 0, 4, 0, 0, 0, 0, 4, 0, 0, 0, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 4, 0, 0, 3, 3, 0, 0, 2, 2, 0, 0, 3, 3, 0, 0, 4, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 2, 2, 0, 0, 4, 0, 0, 0, 0, 4, 0, 0, 2, 2, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      ];
    }
  }

  getObstacles() {
    const obstacles = [];
    const s = this.tileSize;
    for (let r = 0; r < this.grid.length; r++) {
      for (let c = 0; c < this.grid[r].length; c++) {
        if (this.grid[r][c] !== TILE.PATH) {
          obstacles.push({ x: c * s, y: r * s, w: s, h: s });
        }
      }
    }
    return obstacles;
  }

  draw(ctx) {
    const s = this.tileSize;
    for (let r = 0; r < this.grid.length; r++) {
      for (let c = 0; c < this.grid[r].length; c++) {
        const type = this.grid[r][c];
        const x = c * s;
        const y = r * s;
        this._drawTile(ctx, type, x, y, s);
      }
    }
  }

  _drawTile(ctx, type, x, y, s) {
    if (type === TILE.PATH) {
      // Accessible walkable path
      ctx.fillStyle = "#2e2318";
      ctx.fillRect(x, y, s, s);
      ctx.strokeStyle = "rgba(232, 184, 75, 0.08)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
      ctx.fillStyle = "rgba(247, 215, 124, 0.12)";
      ctx.fillRect(x + s * 0.5 - 1, y + s * 0.5 - 1, 2, 2);
      return;
    }

    if (type === TILE.WALL) {
      ctx.fillStyle = "#17110c";
      ctx.fillRect(x, y, s, s);
      ctx.fillStyle = "#3b2c1d";
      ctx.fillRect(x + 2, y + 2, s - 4, 6);
      ctx.strokeStyle = "#5c442b";
      ctx.strokeRect(x + 1, y + 1, s - 2, s - 2);
      return;
    }

    if (type === TILE.SILO) {
      ctx.fillStyle = "#241b12";
      ctx.fillRect(x, y, s, s);
      ctx.beginPath();
      ctx.arc(x + s / 2, y + s / 2, s * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = "#4d3a26";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#b88735";
      ctx.stroke();
      return;
    }

    if (type === TILE.CHUTE) {
      ctx.fillStyle = "#241b12";
      ctx.fillRect(x, y, s, s);
      ctx.fillStyle = "#5c4730";
      ctx.fillRect(x + 6, y + 6, s - 12, s - 12);
      ctx.strokeStyle = "#8b6b43";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 6, y + 6, s - 12, s - 12);
      return;
    }

    // TILE.OBSTACLE
    ctx.fillStyle = "#241b12";
    ctx.fillRect(x, y, s, s);
    ctx.fillStyle = "#3a2a1b";
    ctx.fillRect(x + 5, y + 5, s - 10, s - 10);
    ctx.strokeStyle = "#7a5b33";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 5, y + 5, s - 10, s - 10);
    ctx.beginPath();
    ctx.moveTo(x + 7, y + 7);
    ctx.lineTo(x + s - 7, y + s - 7);
    ctx.stroke();
  }
}
