export class Entity {
  constructor(x, y, radius = 14) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.vx = 0;
    this.vy = 0;
  }

  update(_dt) {}

  draw(_ctx) {}
}
