export class EnvironmentRenderer {
  static drawSkyAndHorizon(ctx, width, height) {
    // Warm golden-dusk sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#17110b");
    sky.addColorStop(0.55, "#2b1e12");
    sky.addColorStop(1, "#3d2914");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Distant sun glow
    const sunGlow = ctx.createRadialGradient(width * 0.78, height * 0.22, 10, width * 0.78, height * 0.22, 240);
    sunGlow.addColorStop(0, "rgba(247, 215, 124, 0.26)");
    sunGlow.addColorStop(0.5, "rgba(232, 184, 75, 0.08)");
    sunGlow.addColorStop(1, "rgba(232, 184, 75, 0)");
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, width, height);

    // Distant silhouette silos & elevator towers
    ctx.fillStyle = "#1d150e";
    const silhouettes = [
      { x: 60, y: 170, w: 46, h: 200 },
      { x: 112, y: 150, w: 54, h: 220 },
      { x: 172, y: 185, w: 40, h: 185 },
      { x: 720, y: 140, w: 58, h: 230 },
      { x: 784, y: 165, w: 48, h: 205 },
    ];
    for (const s of silhouettes) {
      ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.beginPath();
      ctx.moveTo(s.x - 4, s.y);
      ctx.lineTo(s.x + s.w / 2, s.y - 22);
      ctx.lineTo(s.x + s.w + 4, s.y);
      ctx.closePath();
      ctx.fill();
    }

    // Distant conveyor bridge
    ctx.strokeStyle = "#241a11";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(165, 200);
    ctx.lineTo(725, 175);
    ctx.stroke();
  }

  static drawTerraces(ctx, terraces) {
    for (const t of terraces) {
      // Main terrace body
      const grad = ctx.createLinearGradient(t.x, t.y, t.x, t.y + t.h);
      grad.addColorStop(0, "#3a2c1e");
      grad.addColorStop(1, "#211810");
      ctx.fillStyle = grad;
      ctx.fillRect(t.x, t.y, t.w, t.h);

      // Warm golden top rim
      ctx.fillStyle = "#7a5b33";
      ctx.fillRect(t.x, t.y, t.w, 4);

      // Subtle stone/panel seams
      ctx.strokeStyle = "rgba(17, 13, 9, 0.45)";
      ctx.lineWidth = 1;
      for (let x = t.x + 48; x < t.x + t.w; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, t.y + 4);
        ctx.lineTo(x, t.y + t.h);
        ctx.stroke();
      }
    }
  }

  static drawSilo(ctx, silo) {
    const { x, y, w, h } = silo;

    // Cylindrical body shading
    const bodyGrad = ctx.createLinearGradient(x, y, x + w, y);
    bodyGrad.addColorStop(0, "#2b2117");
    bodyGrad.addColorStop(0.35, "#4c3a28");
    bodyGrad.addColorStop(0.75, "#33261a");
    bodyGrad.addColorStop(1, "#1e160f");
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(x, y, w, h);

    // Horizontal steel bands
    ctx.fillStyle = "rgba(232, 184, 75, 0.16)";
    for (let by = y + 26; by < y + h - 10; by += 34) {
      ctx.fillRect(x, by, w, 2);
    }

    // Conical roof
    ctx.beginPath();
    ctx.moveTo(x - 6, y);
    ctx.lineTo(x + w / 2, y - 26);
    ctx.lineTo(x + w + 6, y);
    ctx.closePath();
    ctx.fillStyle = "#5a442b";
    ctx.fill();
    ctx.strokeStyle = "#8a683c";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Small warm maintenance window
    ctx.fillStyle = "#e8b84b";
    ctx.fillRect(x + w * 0.42, y + 38, 10, 14);
  }

  static drawChute(ctx, chute) {
    ctx.save();
    ctx.strokeStyle = "#5c4730";
    ctx.lineWidth = 12;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(chute.x1, chute.y1);
    ctx.lineTo(chute.x2, chute.y2);
    ctx.stroke();

    // Inner highlight
    ctx.strokeStyle = "#8b6b43";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(chute.x1, chute.y1 - 2);
    ctx.lineTo(chute.x2, chute.y2 - 2);
    ctx.stroke();
    ctx.restore();
  }

  static drawHeliostat(ctx, mirror, isSelected = false) {
    const { x, y } = mirror;
    const angle = mirror.displayAngle !== undefined ? mirror.displayAngle : mirror.angle;
    ctx.save();
    ctx.translate(x, y);

    if (isSelected) {
      ctx.save();
      ctx.strokeStyle = "rgba(247, 215, 124, 0.75)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Pedestal
    ctx.fillStyle = "#463524";
    ctx.fillRect(-6, 0, 12, 18);
    ctx.fillStyle = "#2b2015";
    ctx.fillRect(-12, 16, 24, 5);

    ctx.save();
    ctx.rotate(angle);

    // Direction normal arrow
    ctx.strokeStyle = isSelected ? "#fff4cc" : "rgba(247, 215, 124, 0.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(24, 0);
    ctx.lineTo(18, -5);
    ctx.moveTo(24, 0);
    ctx.lineTo(18, 5);
    ctx.stroke();

    // Dark bronze backplate & bright reflective front
    ctx.fillStyle = "#463524";
    ctx.fillRect(-5, -20, 5, 40);
    ctx.fillStyle = "#fff4cc";
    ctx.fillRect(0, -20, 4, 40);
    ctx.strokeStyle = "#b88735";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-5, -20, 9, 40);
    ctx.restore();

    ctx.restore();
  }
}
