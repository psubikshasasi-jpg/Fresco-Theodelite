import { RenaissanceBackground } from "./background.js";

export class Level {
  constructor() {
    this.width = 2400;
    this.height = 720;
    this.spawn = { x: 80, y: 520 };
    this.background = new RenaissanceBackground(960, 540);

    this.platforms = [
      // Starting terrace & boundary wall
      { x: 0, y: 380, width: 28, height: 200, style: "wall" },
      { x: 0, y: 580, width: 320, height: 140, style: "stone" },

      // Wooden scaffold sequence over first chasm
      { x: 390, y: 540, width: 130, height: 20, style: "wood" },
      { x: 590, y: 490, width: 130, height: 20, style: "wood" },
      { x: 790, y: 440, width: 140, height: 20, style: "wood" },
      { x: 1000, y: 500, width: 130, height: 20, style: "wood" },

      // Mid-level stone ruin & dividing wall
      { x: 1200, y: 470, width: 230, height: 28, style: "stone" },
      { x: 1360, y: 380, width: 26, height: 90, style: "wall" },

      // Second chasm: staggered wooden platforms (upper & lower routes)
      { x: 1500, y: 420, width: 120, height: 20, style: "wood" },
      { x: 1690, y: 360, width: 130, height: 20, style: "wood" },
      { x: 1490, y: 290, width: 130, height: 20, style: "wood" },
      { x: 1300, y: 230, width: 140, height: 20, style: "wood" },
      { x: 1890, y: 410, width: 120, height: 20, style: "wood" },

      // Final courtyard
      { x: 2080, y: 440, width: 320, height: 280, style: "stone" },
    ];

    this.decorations = [
      { type: "lantern", x: 360, y: 540 },
      { type: "easel", x: 210, y: 544 },
      { type: "lantern", x: 1220, y: 420 },
      { type: "balustrade", x: 1940, y: 416, width: 140 },
      { type: "lantern", x: 2220, y: 400 },
    ];

    this.initialFrescoes = [
      { x: 455, y: 500, radius: 11 },
      { x: 860, y: 400, radius: 11 },
      { x: 1065, y: 460, radius: 11 },
      { x: 1370, y: 190, radius: 11 },
      { x: 1755, y: 320, radius: 11 },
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
    this.background.draw(ctx, camera, time);

    // Draw decorative props behind platforms/player
    this.drawDecorations(ctx, camera, time);

    // Draw platforms & walls
    for (const p of this.platforms) {
      const x = Math.round(p.x - camera.x);
      const y = Math.round(p.y - camera.y);

      if (p.style === "stone") {
        ctx.fillStyle = "#3b3242";
        ctx.fillRect(x, y, p.width, p.height);
        ctx.fillStyle = "#70617a";
        ctx.fillRect(x, y, p.width, 6);
        // Ashlar block lines
        ctx.strokeStyle = "rgba(24, 20, 28, 0.4)";
        ctx.lineWidth = 1;
        for (let bx = x + 48; bx < x + p.width; bx += 48) {
          ctx.beginPath();
          ctx.moveTo(bx, y + 6);
          ctx.lineTo(bx, y + Math.min(p.height, 42));
          ctx.stroke();
        }
      } else if (p.style === "wood") {
        // Wooden scaffold planks + support brackets
        ctx.fillStyle = "#7a5236";
        ctx.fillRect(x, y, p.width, p.height);
        ctx.fillStyle = "#9c6b48";
        ctx.fillRect(x, y, p.width, 5);
        ctx.fillStyle = "#4d3322";
        ctx.fillRect(x + 8, y + p.height, 6, 18);
        ctx.fillRect(x + p.width - 14, y + p.height, 6, 18);
        // Brass rivets
        ctx.fillStyle = "#c99a49";
        ctx.fillRect(x + 6, y + 8, 3, 3);
        ctx.fillRect(x + p.width - 9, y + 8, 3, 3);
      } else if (p.style === "wall") {
        ctx.fillStyle = "#4b3f52";
        ctx.fillRect(x, y, p.width, p.height);
        ctx.fillStyle = "#c99a49";
        ctx.fillRect(x - 3, y, p.width + 6, 6);
        ctx.fillStyle = "#6e5f78";
        ctx.fillRect(x - 2, y + p.height - 10, p.width + 4, 10);
      } else {
        // Carved arch lintel
        ctx.fillStyle = "#5c4c47";
        ctx.fillRect(x, y, p.width, p.height);
        ctx.fillStyle = "#c99a49";
        ctx.fillRect(x, y, p.width, 4);
        ctx.fillStyle = "#7a675f";
        ctx.fillRect(x + p.width / 2 - 10, y + 4, 20, p.height - 4);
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

  drawDecorations(ctx, camera, time) {
    for (const d of this.decorations) {
      const x = Math.round(d.x - camera.x);
      const y = Math.round(d.y - camera.y);

      if (d.type === "lantern") {
        const flicker = 0.22 + Math.sin(time * 6 + d.x) * 0.04;
        ctx.fillStyle = `rgba(255, 198, 102, ${flicker})`;
        ctx.beginPath();
        ctx.arc(x + 6, y + 12, 22, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#4d3322";
        ctx.fillRect(x + 4, y, 4, 40);
        ctx.fillStyle = "#c99a49";
        ctx.fillRect(x + 1, y + 6, 10, 12);
        ctx.fillStyle = "#ffe08a";
        ctx.fillRect(x + 3, y + 8, 6, 8);
      } else if (d.type === "easel") {
        ctx.strokeStyle = "#6e4930";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y + 36);
        ctx.lineTo(x + 12, y);
        ctx.lineTo(x + 24, y + 36);
        ctx.stroke();

        ctx.fillStyle = "#e6d6b8";
        ctx.fillRect(x + 3, y + 6, 18, 16);
        ctx.fillStyle = "#d46a4c";
        ctx.fillRect(x + 6, y + 9, 12, 6);
      } else if (d.type === "balustrade") {
        ctx.fillStyle = "#5c5066";
        ctx.fillRect(x, y, d.width, 5);
        for (let bx = x + 8; bx < x + d.width - 8; bx += 22) {
          ctx.fillRect(bx, y + 5, 6, 19);
        }
      }
    }
  }
}
