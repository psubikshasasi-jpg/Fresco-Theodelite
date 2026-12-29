const MOSAIC_COLORS = ["#d46a4c", "#c99a49", "#3b6e8c", "#f4ebd9"];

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
    this.tesserae = [];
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

    // Update plaster-mosaic tesserae particles
    for (let i = this.tesserae.length - 1; i >= 0; i--) {
      const t = this.tesserae[i];
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      t.vy += 260 * dt;
      t.life -= dt;
      if (t.life <= 0) {
        this.tesserae.splice(i, 1);
      }
    }

    // Left-click fires a Plaster-Mosaic Theodolite pulse
    if (input.mouse.justPressed) {
      this.pulseTimer = 0.28;
      this.spawnTesserae(this.endX, this.endY, 10);
      this.checkFrescoSurvey(frescoes, cos, sin, dist);
    }
  }

  spawnTesserae(wx, wy, count) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 45 + Math.random() * 90;
      this.tesserae.push({
        x: wx,
        y: wy,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 40,
        size: 3 + (i % 3),
        color: MOSAIC_COLORS[i % MOSAIC_COLORS.length],
        life: 0.45 + Math.random() * 0.25,
      });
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
        this.spawnTesserae(f.x, f.y, 16);
      }
    }
  }

  draw(ctx, camera, input) {
    const ox = Math.round(this.originX - camera.x);
    const oy = Math.round(this.originY - camera.y);
    const ex = Math.round(this.endX - camera.x);
    const ey = Math.round(this.endY - camera.y);

    ctx.save();

    // Sightline
    if (this.pulseTimer > 0) {
      ctx.strokeStyle = `rgba(255, 222, 120, ${this.pulseTimer * 3.2})`;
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

    // Rotating brass Theodolite transit scope at player origin
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(this.angle);
    ctx.fillStyle = "#c99a49";
    ctx.fillRect(2, -3, 14, 6);
    ctx.fillStyle = "#7fd4d8";
    ctx.fillRect(15, -2, 3, 4);
    ctx.restore();

    // Plaster-mosaic tesserae particles
    for (const t of this.tesserae) {
      ctx.globalAlpha = Math.max(0, t.life * 1.6);
      ctx.fillStyle = t.color;
      ctx.fillRect(Math.round(t.x - camera.x), Math.round(t.y - camera.y), t.size, t.size);
    }
    ctx.globalAlpha = 1;

    // Plaster-mosaic alignment reticle at mouse cursor
    const mx = Math.round(input.mouse.x);
    const my = Math.round(input.mouse.y);
    const active = this.pulseTimer > 0;

    // 3x3 mosaic tile frame
    const tile = 5;
    for (let gx = -1; gx <= 1; gx++) {
      for (let gy = -1; gy <= 1; gy++) {
        if (gx === 0 && gy === 0) continue;
        ctx.fillStyle = active
          ? MOSAIC_COLORS[(gx + gy + 4) % MOSAIC_COLORS.length]
          : "rgba(244, 235, 217, 0.25)";
        ctx.fillRect(mx + gx * 8 - tile / 2, my + gy * 8 - tile / 2, tile, tile);
      }
    }

    ctx.strokeStyle = active ? "#ffe37a" : "#c99a49";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(mx, my, 14, 0, Math.PI * 2);
    ctx.stroke();

    // Angle & distance readout near reticle
    const deg = Math.round((-this.angle * 180) / Math.PI);
    ctx.fillStyle = "rgba(244, 235, 217, 0.85)";
    ctx.font = "11px monospace";
    ctx.fillText(`${deg}° · ${Math.round(this.distance)}m`, mx + 18, my - 12);

    ctx.restore();
  }
}
