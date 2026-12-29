export class Level {
  constructor() {
    this.width = 2400;
    this.height = 720;
    this.spawn = { x: 80, y: 520 };

    this.platforms = [
      // Starting terrace
      { x: 0, y: 580, width: 420, height: 140, style: "stone" },
      // Stepping pillars
      { x: 480, y: 520, width: 150, height: 24, style: "arch" },
      { x: 690, y: 450, width: 160, height: 24, style: "arch" },
      { x: 910, y: 380, width: 180, height: 24, style: "arch" },
      // Lower aqueduct span
      { x: 620, y: 600, width: 320, height: 120, style: "stone" },
      // Mid-level ruin
      { x: 1160, y: 460, width: 240, height: 28, style: "stone" },
      { x: 1470, y: 390, width: 140, height: 24, style: "arch" },
      { x: 1680, y: 320, width: 160, height: 24, style: "arch" },
      // High fresco ledge
      { x: 1320, y: 240, width: 220, height: 24, style: "arch" },
      // Final courtyard
      { x: 1900, y: 440, width: 500, height: 280, style: "stone" },
    ];

    this.initialFrescoes = [
      { x: 545, y: 480, radius: 11 },
      { x: 990, y: 340, radius: 11 },
      { x: 770, y: 560, radius: 11 },
      { x: 1420, y: 200, radius: 11 },
      { x: 1750, y: 280, radius: 11 },
    ];

    this.goal = { x: 2260, y: 360, width: 56, height: 80 };
    this.reset();
  }

  reset() {
    this.frescoes = this.initialFrescoes.map((f) => ({
      ...f,
      collected: false,
    }));
  }

  get collectedCount() {
    return this.frescoes.filter((f) => f.collected).length;
  }

  get totalFrescoes() {
    return this.frescoes.length;
  }

  update(player) {
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    for (const f of this.frescoes) {
      if (f.collected) continue;
      const dx = px - f.x;
      const dy = py - f.y;
      if (dx * dx + dy * dy < (f.radius + 16) * (f.radius + 16)) {
        f.collected = true;
      }
    }

    return player.intersects(this.goal);
  }

  draw(ctx, camera, time) {
    this.drawBackground(ctx, camera);

    // Draw platforms
    for (const p of this.platforms) {
      const x = Math.round(p.x - camera.x);
      const y = Math.round(p.y - camera.y);

      if (p.style === "stone") {
        ctx.fillStyle = "#3a3342";
        ctx.fillRect(x, y, p.width, p.height);
        ctx.fillStyle = "#6e6278";
        ctx.fillRect(x, y, p.width, 6);
      } else {
        ctx.fillStyle = "#5c4c47";
        ctx.fillRect(x, y, p.width, p.height);
        ctx.fillStyle = "#c99a49";
        ctx.fillRect(x, y, p.width, 4);
      }
    }

    // Draw fresco fragments
    for (const f of this.frescoes) {
      if (f.collected) continue;
      const fx = Math.round(f.x - camera.x);
      const fy = Math.round(f.y - camera.y + Math.sin(time * 3 + f.x * 0.01) * 4);

      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(time * 1.4);
      ctx.fillStyle = "#e5b85b";
      ctx.fillRect(-9, -9, 18, 18);
      ctx.fillStyle = "#d46a4c";
      ctx.fillRect(-5, -5, 10, 10);
      ctx.restore();
    }

    // Draw goal archway
    const gx = Math.round(this.goal.x - camera.x);
    const gy = Math.round(this.goal.y - camera.y);
    ctx.fillStyle = "#7a6a58";
    ctx.fillRect(gx, gy, this.goal.width, this.goal.height);
    ctx.fillStyle = "#18141c";
    ctx.fillRect(gx + 10, gy + 14, this.goal.width - 20, this.goal.height - 14);
    ctx.fillStyle = "#c99a49";
    ctx.fillRect(gx - 4, gy - 6, this.goal.width + 8, 8);
  }

  drawBackground(ctx, camera) {
    // Sky gradient
    const grad = ctx.createLinearGradient(0, 0, 0, 540);
    grad.addColorStop(0, "#1d1826");
    grad.addColorStop(1, "#352838");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 540);

    // Distant parallax aqueduct arches
    ctx.fillStyle = "rgba(255, 224, 178, 0.06)";
    const offset = -(camera.x * 0.25) % 180;
    for (let x = offset - 180; x < 1140; x += 180) {
      ctx.fillRect(x, 260, 24, 280);
      ctx.fillRect(x + 24, 260, 156, 22);
    }
  }
}
