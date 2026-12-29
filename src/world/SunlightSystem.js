export class SunlightSystem {
  constructor(originX, originY, angle, maxBounces = 6) {
    this.originX = originX;
    this.originY = originY;
    this.angle = angle;
    this.maxBounces = maxBounces;
    this.segments = [];
    this.animTime = 0;
  }

  update(obstacles, mirrors, collectors, dt = 0.016) {
    this.animTime += dt;
    for (const c of collectors) {
      c.isLit = false;
    }

    this.segments = [];
    let rayOrigin = { x: this.originX, y: this.originY };
    let rayDir = { x: Math.cos(this.angle), y: Math.sin(this.angle) };
    let lastMirror = null;

    for (let bounce = 0; bounce <= this.maxBounces; bounce++) {
      let closest = { dist: 1600, point: null, type: null, normal: null, ref: null };

      // 1. Check obstacles (AABBs)
      for (const rect of obstacles) {
        const hit = this._intersectAABB(rayOrigin, rayDir, rect);
        if (hit && hit.dist < closest.dist) {
          closest = { dist: hit.dist, point: hit.point, type: "wall", normal: null, ref: null };
        }
      }

      // 2. Check mirrors (line segments)
      for (const mirror of mirrors) {
        if (mirror === lastMirror) continue;
        const half = (mirror.length || 42) / 2;
        const tx = -Math.sin(mirror.angle);
        const ty = Math.cos(mirror.angle);
        const p1 = { x: mirror.x - tx * half, y: mirror.y - ty * half };
        const p2 = { x: mirror.x + tx * half, y: mirror.y + ty * half };

        const hit = this._intersectSegment(rayOrigin, rayDir, p1, p2);
        if (hit && hit.dist < closest.dist) {
          const nx = Math.cos(mirror.angle);
          const ny = Math.sin(mirror.angle);
          closest = { dist: hit.dist, point: hit.point, type: "mirror", normal: { x: nx, y: ny }, ref: mirror };
        }
      }

      const endPoint = closest.point || {
        x: rayOrigin.x + rayDir.x * closest.dist,
        y: rayOrigin.y + rayDir.y * closest.dist,
      };

      // Check if this segment illuminates any moving collectors
      for (const collector of collectors) {
        if (this._segmentHitsCircle(rayOrigin, endPoint, collector.x, collector.y, collector.radius)) {
          collector.isLit = true;
        }
      }

      this.segments.push({ x1: rayOrigin.x, y1: rayOrigin.y, x2: endPoint.x, y2: endPoint.y });

      if (closest.type === "mirror" && closest.normal) {
        const dot = rayDir.x * closest.normal.x + rayDir.y * closest.normal.y;
        rayDir = {
          x: rayDir.x - 2 * dot * closest.normal.x,
          y: rayDir.y - 2 * dot * closest.normal.y,
        };
        rayOrigin = {
          x: endPoint.x + rayDir.x * 0.5,
          y: endPoint.y + rayDir.y * 0.5,
        };
        lastMirror = closest.ref;
      } else {
        break;
      }
    }
  }

  draw(ctx) {
    ctx.save();

    // Sun emitter node
    ctx.beginPath();
    ctx.arc(this.originX, this.originY, 10, 0, Math.PI * 2);
    ctx.fillStyle = "#f7d77c";
    ctx.shadowColor = "#e8b84b";
    ctx.shadowBlur = 16;
    ctx.fill();

    // Light beam segments
    const pulse = 11 + Math.sin(this.animTime * 4.5) * 1.5;
    for (const seg of this.segments) {
      // Outer golden glow
      ctx.strokeStyle = "rgba(232, 184, 75, 0.28)";
      ctx.lineWidth = pulse;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      // Bright core beam
      ctx.strokeStyle = "rgba(255, 240, 185, 0.92)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      // Impact spark
      ctx.fillStyle = "#fff4cc";
      ctx.beginPath();
      ctx.arc(seg.x2, seg.y2, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _intersectSegment(origin, dir, p1, p2) {
    const v1x = origin.x - p1.x;
    const v1y = origin.y - p1.y;
    const v2x = p2.x - p1.x;
    const v2y = p2.y - p1.y;
    const v3x = -dir.y;
    const v3y = dir.x;

    const dot = v2x * v3x + v2y * v3y;
    if (Math.abs(dot) < 1e-6) return null;

    const t1 = (v2x * v1y - v2y * v1x) / dot;
    const t2 = (v1x * v3x + v1y * v3y) / dot;

    if (t1 > 0.5 && t2 >= 0 && t2 <= 1) {
      return {
        dist: t1,
        point: { x: origin.x + dir.x * t1, y: origin.y + dir.y * t1 },
      };
    }
    return null;
  }

  _intersectAABB(origin, dir, rect) {
    const invX = dir.x !== 0 ? 1 / dir.x : 1e9;
    const invY = dir.y !== 0 ? 1 / dir.y : 1e9;

    const t1 = (rect.x - origin.x) * invX;
    const t2 = (rect.x + rect.w - origin.x) * invX;
    const t3 = (rect.y - origin.y) * invY;
    const t4 = (rect.y + rect.h - origin.y) * invY;

    const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
    const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));

    if (tmax < 0 || tmin > tmax || tmin < 0.5) return null;

    return {
      dist: tmin,
      point: { x: origin.x + dir.x * tmin, y: origin.y + dir.y * tmin },
    };
  }

  _segmentHitsCircle(p1, p2, cx, cy, r) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return false;
    const t = Math.max(0, Math.min(1, ((cx - p1.x) * dx + (cy - p1.y) * dy) / lenSq));
    const projX = p1.x + t * dx;
    const projY = p1.y + t * dy;
    return (cx - projX) ** 2 + (cy - projY) ** 2 <= r * r;
  }
}
