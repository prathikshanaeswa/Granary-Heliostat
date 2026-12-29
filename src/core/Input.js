export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pointer = { x: 0, y: 0, isDown: false };

    window.addEventListener("keydown", (e) => this.keys.add(e.key.toLowerCase()));
    window.addEventListener("keyup", (e) => this.keys.delete(e.key.toLowerCase()));

    canvas.addEventListener("pointermove", (e) => this._updatePointer(e));
    canvas.addEventListener("pointerdown", (e) => {
      this._updatePointer(e);
      this.pointer.isDown = true;
    });
    window.addEventListener("pointerup", () => {
      this.pointer.isDown = false;
    });
  }

  _updatePointer(event) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    this.pointer.x = (event.clientX - rect.left) * scaleX;
    this.pointer.y = (event.clientY - rect.top) * scaleY;
  }

  isDown(key) {
    return this.keys.has(key.toLowerCase());
  }

  getMovementVector() {
    let dx = 0;
    let dy = 0;

    if (this.isDown("w") || this.isDown("arrowup")) dy -= 1;
    if (this.isDown("s") || this.isDown("arrowdown")) dy += 1;
    if (this.isDown("a") || this.isDown("arrowleft")) dx -= 1;
    if (this.isDown("d") || this.isDown("arrowright")) dx += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    return { x: dx, y: dy };
  }
}
