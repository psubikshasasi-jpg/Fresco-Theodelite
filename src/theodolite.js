import { sound } from "./sound.js";

const MOSAIC_COLORS = ["#d46a4c", "#c99a49", "#3b6e8c", "#f4ebd9"];

export class Theodolite {
  constructor() {
    this.angle = 0;
    this.originX = 0;
    this.originY = 0;
    this.endX = 0;
    this.endY = 0;
    this.distance = 0;
    this.hitPlatform = false;
    this.isAligned = false;
    this.alignReason = "";
    this.pulseTimer = 0;
    this.maxRange = 900;
    this.tesserae = [];
    this.bridges = [];
    this.maxBridges = 3;
    this.lastMouseX = -1;
    this.lastMouseY = -1;
  }

  reset() {
    this.bridges = [];
    this.tesserae = [];
    this.pulseTimer = 0;
  }

  update(dt, player, input, camera, platforms, frescoes) {
    this.originX = player.x + player.width / 2;
    this.originY = player.y + 16;

    // Rotate via mouse when cursor moves
    if (input.mouse.x !== this.lastMouseX || input.mouse.y !== this.lastMouseY) {
      this.lastMouseX = input.mouse.x;
      this.lastMouseY = input.mouse.y;
      const worldMouseX = input.mouse.x + camera.x;
      const worldMouseY = input.mouse.y + camera.y;
      this.angle = Math.atan2(worldMouseY - this.originY, worldMouseX - this.originX);
    }

    // Also allow fine-tuning rotation with Q / E keys
    const rotSpeed = 2.4;
    if (input.isDown("KeyQ")) this.angle -= rotSpeed * dt;
    if (input.isDown("KeyE")) this.angle += rotSpeed * dt;

    // Raycast against platforms to stop the sightline on solid stone/wood
    const step = 6;
    const cos = Math.cos(this.angle);
    const sin = Math.sin(this.angle);
    let dist = 0;
    let hit = false;

    while (dist < this.maxRange) {
      dist += step;
      const rx = this.originX + cos * dist;
      const ry = this.originY + sin * dist;

      for (const p of platforms) {
        if (rx >= p.x && rx <= p.x + p.width && ry >= p.y && ry <= p.y + p.height) {
          hit = true;
          break;
        }
      }
      if (hit) break;
    }

    this.distance = dist;
    this.hitPlatform = hit;
    this.endX = this.originX + cos * dist;
    this.endY = this.originY + sin * dist;

    // Alignment check: must be near-horizontal (walkable slope) and anchored on a platform
    const walkableSlope = Math.abs(sin) <= 0.45;
    const validSpan = dist >= 30;
    this.isAligned = hit && walkableSlope && validSpan;
    if (!walkableSlope) {
      this.alignReason = "TOO STEEP";
    } else if (!hit) {
      this.alignReason = "NO ANCHOR";
    } else if (!validSpan) {
      this.alignReason = "TOO CLOSE";
    } else {
      this.alignReason = "ALIGNED";
    }

    // Make active bridges disappear when alignment is lost
    if (!this.isAligned && this.bridges.length > 0) {
      this.bridges = [];
    }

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

    // Left-click creates a solid laser bridge ONLY when alignment is correct
    if (input.mouse.justPressed) {
      this.pulseTimer = 0.28;
      if (this.isAligned) {
        this.createBridge();
        this.spawnTesserae(this.endX, this.endY, 10);
      }
      this.checkFrescoSurvey(frescoes, cos, sin, dist);
    }
  }

  createBridge() {
    const dx = this.endX - this.originX;
    const dy = this.endY - this.originY;
    const len = Math.hypot(dx, dy);
    if (len < 24) return;

    // Build stepped AABB colliders along the beam so the player can walk across
    const stepSize = 14;
    const steps = Math.max(2, Math.floor(len / stepSize));
    const colliders = [];
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const cx = this.originX + dx * t;
      const cy = this.originY + dy * t;
      colliders.push({
        x: cx - 8,
        y: cy - 5,
        width: 16,
        height: 10,
      });
    }

    this.bridges.push({
      x1: this.originX,
      y1: this.originY,
      x2: this.endX,
      y2: this.endY,
      colliders,
    });

    if (this.bridges.length > this.maxBridges) {
      this.bridges.shift();
    }
    sound.playBridgeCreate();
  }

  getBridgeColliders() {
    const all = [];
    for (const b of this.bridges) {
      for (const c of b.colliders) {
        all.push(c);
      }
    }
    return all;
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

    // Draw solid laser bridges
    for (const b of this.bridges) {
      const bx1 = Math.round(b.x1 - camera.x);
      const by1 = Math.round(b.y1 - camera.y);
      const bx2 = Math.round(b.x2 - camera.x);
      const by2 = Math.round(b.y2 - camera.y);

      ctx.strokeStyle = "rgba(127, 212, 216, 0.35)";
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bx1, by1);
      ctx.lineTo(bx2, by2);
      ctx.stroke();

      ctx.strokeStyle = "#8ff5f8";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(bx1, by1);
      ctx.lineTo(bx2, by2);
      ctx.stroke();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx1, by1);
      ctx.lineTo(bx2, by2);
      ctx.stroke();
    }
    ctx.lineCap = "butt";

    // Straight laser beam from the Theodolite across gaps
    const pulsing = this.pulseTimer > 0;
    const beamGlow = this.isAligned
      ? "rgba(78, 242, 161, 0.45)"
      : "rgba(232, 93, 74, 0.35)";
    const beamCore = this.isAligned ? "#4ef2a1" : "#e85d4a";

    // Outer beam glow
    ctx.strokeStyle = pulsing && this.isAligned ? "rgba(255, 222, 120, 0.65)" : beamGlow;
    ctx.lineWidth = pulsing ? 6 : 4;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Inner straight laser core
    ctx.strokeStyle = pulsing && this.isAligned ? "#fff3b0" : beamCore;
    ctx.lineWidth = pulsing ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Laser impact point across the gap
    ctx.fillStyle = beamCore;
    ctx.beginPath();
    ctx.arc(ex, ey, this.isAligned ? 4.5 : 3, 0, Math.PI * 2);
    ctx.fill();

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

    ctx.strokeStyle = this.isAligned ? "#4ef2a1" : "#e85d4a";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(mx, my, 14, 0, Math.PI * 2);
    ctx.stroke();

    // Angle, distance & alignment indicator near reticle
    const deg = Math.round((-this.angle * 180) / Math.PI);
    ctx.fillStyle = this.isAligned ? "#4ef2a1" : "#e85d4a";
    ctx.font = "bold 11px monospace";
    ctx.fillText(
      `${deg}° · ${Math.round(this.distance)}m · ${this.alignReason}`,
      mx + 18,
      my - 12
    );

    ctx.restore();
  }
}
