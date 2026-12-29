export class Theodolite {
  constructor() {
    this.angle = 0;
    this.originX = 0;
    this.originY = 0;
    this.endX = 0;
    this.endY = 0;
    this.distance = 0;
    this.pulseTimer = 0;
    this.maxRange = 520;
  }

  update(dt, player, input, camera, platforms, frescoes) {
    this.originX = player.x + player.width / 2;
    this.originY = player.y + 16;

    const worldMouseX = input.mouse.x + camera.x;
    const worldMouseY = input.mouse.y + camera.y;

    const dx = worldMouseX - this.originX;
    const dy = worldMouseY - this.originY;
    this.angle = Math.atan2(dy, dx);

    // Raycast against platforms to stop the sightline on solid stone/wood
    const step = 6;
    const cos = Math.cos(this.angle);
    const sin = Math.sin(this.angle);
    let dist = 0;

    while (dist < this.maxRange) {
      dist += step;
      const rx = this.originX + cos * dist;
      const ry = this.originY + sin * dist;

      let hit = false;
      for (const p of platforms) {
        if (rx >= p.x && rx <= p.x + p.width && ry >= p.y && ry <= p.y + p.height) {
          hit = true;
          break;
        }
      }
      if (hit) break;
    }

    this.distance = dist;
    this.endX = this.originX + cos * dist;
    this.endY = this.originY + sin * dist;

    if (this.pulseTimer > 0) {
      this.pulseTimer = Math.max(0, this.pulseTimer - dt);
    }

    // Left-click fires a Theodolite survey pulse along the sightline
    if (input.mouse.justPressed) {
      this.pulseTimer = 0.25;
      this.checkFrescoSurvey(frescoes, cos, sin, dist);
    }
  }

  checkFrescoSurvey(frescoes, cos, sin, maxDist) {
    for (const f of frescoes) {
      if (f.collected) continue;
      const fx = f.x - this.originX;
      const fy = f.y - this.originY;
      const proj = fx * cos + fy * sin;
      if (proj < 0 || proj > maxDist) continue;
      const perpSq = fx * fx + fy * fy - proj * proj;
      if (perpSq <= (f.radius + 10) * (f.radius + 10)) {
        f.collected = true;
      }
    }
  }

  draw(ctx, camera, input) {
    const ox = Math.round(this.originX - camera.x);
    const oy = Math.round(this.originY - camera.y);
    const ex = Math.round(this.endX - camera.x);
    const ey = Math.round(this.endY - camera.y);

    // Sightline
    ctx.save();
    if (this.pulseTimer > 0) {
      ctx.strokeStyle = `rgba(255, 222, 120, ${this.pulseTimer * 3.5})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    } else {
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = "rgba(201, 154, 73, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Brass reticle at mouse cursor
    const mx = Math.round(input.mouse.x);
    const my = Math.round(input.mouse.y);
    ctx.strokeStyle = this.pulseTimer > 0 ? "#ffe37a" : "#c99a49";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(mx, my, 9, 0, Math.PI * 2);
    ctx.moveTo(mx - 13, my);
    ctx.lineTo(mx - 5, my);
    ctx.moveTo(mx + 5, my);
    ctx.lineTo(mx + 13, my);
    ctx.moveTo(mx, my - 13);
    ctx.lineTo(mx, my - 5);
    ctx.moveTo(mx, my + 5);
    ctx.lineTo(mx, my + 13);
    ctx.stroke();

    // Angle & distance readout near reticle
    const deg = Math.round((-this.angle * 180) / Math.PI);
    ctx.fillStyle = "rgba(244, 235, 217, 0.8)";
    ctx.font = "11px monospace";
    ctx.fillText(`${deg}° · ${Math.round(this.distance)}m`, mx + 14, my - 10);

    ctx.restore();
  }
}
