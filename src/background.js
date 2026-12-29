export class RenaissanceBackground {
  constructor(viewWidth, viewHeight) {
    this.viewWidth = viewWidth;
    this.viewHeight = viewHeight;

    // Deterministic dust motes for sunbeam atmosphere
    this.motes = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 137) % viewWidth,
      y: (i * 89) % viewHeight,
      r: 1 + (i % 2),
      speed: 8 + (i % 5) * 4,
      phase: i * 0.7,
    }));
  }

  draw(ctx, camera, time) {
    const w = this.viewWidth;
    const h = this.viewHeight;

    // 1. Deep Renaissance dome interior gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#171422");
    sky.addColorStop(0.45, "#282033");
    sky.addColorStop(1, "#3b2c36");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // 2. Distant coffered dome & oculus light
    this.drawDomeVault(ctx, camera, w, h);

    // 3. Sunbeams from the oculus
    this.drawSunbeams(ctx, camera, w, h, time);

    // 4. Far parallax stone colonnade & frescoed arches
    this.drawColonnade(ctx, camera, w, h);

    // 5. Midground wooden scaffolding towers & hoists
    this.drawWoodenScaffolding(ctx, camera, w, h);

    // 6. Floating dust motes
    ctx.fillStyle = "rgba(255, 226, 168, 0.35)";
    for (const m of this.motes) {
      const mx = (m.x - camera.x * 0.15 + time * m.speed * 0.3 + w * 4) % w;
      const my = (m.y + Math.sin(time * 0.8 + m.phase) * 12 + h) % h;
      ctx.fillRect(Math.round(mx), Math.round(my), m.r, m.r);
    }
  }

  drawDomeVault(ctx, camera, w, h) {
    const centerX = w * 0.5 - (camera.x * 0.05) % 120;

    // Subtle dome ribs
    ctx.strokeStyle = "rgba(201, 154, 73, 0.12)";
    ctx.lineWidth = 3;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(centerX, -40);
      ctx.quadraticCurveTo(centerX + i * 160, h * 0.25, centerX + i * 240, h);
      ctx.stroke();
    }

    // Oculus glow at top
    const oculus = ctx.createRadialGradient(centerX, 20, 10, centerX, 20, 260);
    oculus.addColorStop(0, "rgba(255, 220, 150, 0.28)");
    oculus.addColorStop(0.5, "rgba(212, 138, 76, 0.09)");
    oculus.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = oculus;
    ctx.fillRect(0, 0, w, h);
  }

  drawSunbeams(ctx, camera, w, h, time) {
    const shift = -(camera.x * 0.08) % 240;
    const pulse = 0.05 + Math.sin(time * 0.7) * 0.015;
    ctx.fillStyle = `rgba(255, 215, 145, ${pulse})`;

    for (let i = 0; i < 3; i++) {
      const topX = 220 + i * 260 + shift;
      ctx.beginPath();
      ctx.moveTo(topX, 0);
      ctx.lineTo(topX + 70, 0);
      ctx.lineTo(topX + 210, h);
      ctx.lineTo(topX + 60, h);
      ctx.closePath();
      ctx.fill();
    }
  }

  drawColonnade(ctx, camera, w, h) {
    const spacing = 220;
    const offset = -(camera.x * 0.22) % spacing;

    for (let x = offset - spacing; x < w + spacing; x += spacing) {
      // Stone column
      ctx.fillStyle = "rgba(74, 58, 72, 0.55)";
      ctx.fillRect(x, 150, 34, h - 150);

      // Column capital
      ctx.fillStyle = "rgba(201, 154, 73, 0.22)";
      ctx.fillRect(x - 6, 142, 46, 12);

      // Archway lintel
      ctx.fillStyle = "rgba(62, 49, 62, 0.5)";
      ctx.fillRect(x + 34, 150, spacing - 34, 24);

      // Frescoed lunette medallion
      ctx.fillStyle = "rgba(186, 102, 74, 0.16)";
      ctx.beginPath();
      ctx.arc(x + spacing * 0.5 + 17, 132, 26, Math.PI, 0);
      ctx.fill();
    }
  }

  drawWoodenScaffolding(ctx, camera, w, h) {
    const spacing = 360;
    const offset = -(camera.x * 0.42) % spacing;

    for (let x = offset - spacing; x < w + spacing; x += spacing) {
      const towerX = x + 40;
      const towerW = 110;

      // Vertical timber posts
      ctx.fillStyle = "rgba(92, 62, 42, 0.68)";
      ctx.fillRect(towerX, 180, 10, h - 180);
      ctx.fillRect(towerX + towerW - 10, 180, 10, h - 180);

      // Horizontal scaffold tiers
      for (let ty = 220; ty < h; ty += 95) {
        ctx.fillStyle = "rgba(115, 78, 52, 0.72)";
        ctx.fillRect(towerX - 8, ty, towerW + 16, 8);

        // Diagonal cross-bracing
        ctx.strokeStyle = "rgba(84, 56, 38, 0.65)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(towerX + 5, ty + 8);
        ctx.lineTo(towerX + towerW - 5, ty + 95);
        ctx.moveTo(towerX + towerW - 5, ty + 8);
        ctx.lineTo(towerX + 5, ty + 95);
        ctx.stroke();
      }

      // Hanging rope & lantern on top tier
      ctx.strokeStyle = "rgba(201, 154, 73, 0.4)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(towerX + towerW / 2, 228);
      ctx.lineTo(towerX + towerW / 2, 255);
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 198, 102, 0.75)";
      ctx.fillRect(towerX + towerW / 2 - 4, 255, 8, 10);
    }
  }
}
