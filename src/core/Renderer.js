export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
  }

  clear() {
    this.ctx.fillStyle = "#161310";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawPauseOverlay() {
    const { width, height } = this.canvas;
    this.ctx.save();
    this.ctx.fillStyle = "rgba(12, 10, 8, 0.72)";
    this.ctx.fillRect(0, 0, width, height);

    this.ctx.fillStyle = "#f2e8d5";
    this.ctx.font = "700 28px system-ui, sans-serif";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    this.ctx.fillText("PAUSED", width / 2, height / 2);
    this.ctx.restore();
  }
}
