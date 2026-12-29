export class Level {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.gridSize = 48;
  }

  update(_dt) {}

  draw(ctx) {
    ctx.save();
    ctx.strokeStyle = "rgba(242, 232, 213, 0.05)";
    ctx.lineWidth = 1;

    for (let x = 0; x <= this.width; x += this.gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }

    for (let y = 0; y <= this.height; y += this.gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }

    ctx.restore();
  }
}
