import { RenaissanceBackground } from "./background.js";
import { sound } from "./sound.js";

export class Level {
  constructor(levelNumber = 1) {
    this.levelNumber = levelNumber;
    this.background = new RenaissanceBackground(960, 540);

    if (levelNumber === 2) {
      this.setupLevel2();
    } else {
      this.setupLevel1();
    }

    this.reset();
  }

  setupLevel1() {
    this.width = 1800;
    this.height = 720;
    this.spawn = { x: 80, y: 500 };

    this.platforms = [
      // Starting terrace & boundary wall
      { x: 0, y: 360, width: 28, height: 200, style: "wall" },
      { x: 0, y: 560, width: 340, height: 160, style: "stone" },

      // Easy wooden platforms leading to the chasm
      { x: 390, y: 530, width: 150, height: 20, style: "wood" },
      { x: 600, y: 500, width: 160, height: 20, style: "wood" },

      // Unstable floor tiles near the chasm & courtyard
      { x: 840, y: 540, width: 90, height: 18, style: "unstable" },
      { x: 970, y: 520, width: 90, height: 18, style: "unstable" },

      // Single tutorial chasm (x: 760 -> 1120) — aim Theodolite across to bridge!
      { x: 1120, y: 500, width: 160, height: 20, style: "wood" },

      // Final courtyard
      { x: 1320, y: 480, width: 480, height: 240, style: "stone" },
    ];

    this.decorations = [
      { type: "theodolite_stand", x: 240, y: 516 },
      { type: "easel", x: 160, y: 524 },
      { type: "lantern", x: 310, y: 520 },
      { type: "balustrade", x: 1360, y: 456, width: 140 },
      { type: "lantern", x: 1610, y: 440 },
    ];

    this.initialFrescoes = [
      { x: 465, y: 490, radius: 11 },
      { x: 940, y: 460, radius: 11 },
      { x: 1200, y: 460, radius: 11 },
    ];

    this.plasterHazards = [
      { x: 200, y: 552, width: 56, height: 10 },
      { x: 1170, y: 492, width: 52, height: 10 },
      { x: 1450, y: 472, width: 64, height: 10 },
    ];

    this.goal = { x: 1660, y: 400, width: 56, height: 80 };
  }

  setupLevel2() {
    this.width = 2600;
    this.height = 720;
    this.spawn = { x: 70, y: 500 };

    this.platforms = [
      // Starting terrace & boundary wall
      { x: 0, y: 360, width: 28, height: 200, style: "wall" },
      { x: 0, y: 560, width: 260, height: 160, style: "stone" },

      // Large Chasm 1 (x: 260 -> 660) — Theodolite #1
      { x: 660, y: 530, width: 120, height: 20, style: "wood" },
      { x: 830, y: 495, width: 80, height: 18, style: "unstable" },
      { x: 945, y: 475, width: 80, height: 18, style: "unstable" },
      { x: 1060, y: 460, width: 160, height: 24, style: "stone" },

      // Large Chasm 2 (x: 1220 -> 1600) — Theodolite #2
      { x: 1600, y: 430, width: 130, height: 20, style: "wood" },
      { x: 1780, y: 395, width: 80, height: 18, style: "unstable" },
      { x: 1895, y: 375, width: 80, height: 18, style: "unstable" },
      { x: 2010, y: 410, width: 130, height: 20, style: "wood" },

      // Large Chasm 3 (x: 2140 -> 2320) — Theodolite #3
      { x: 2200, y: 425, width: 80, height: 18, style: "unstable" },
      { x: 2320, y: 440, width: 280, height: 280, style: "stone" },
    ];

    this.decorations = [
      { type: "theodolite_stand", x: 200, y: 516 },
      { type: "lantern", x: 120, y: 520 },
      { type: "theodolite_stand", x: 1120, y: 416 },
      { type: "lantern", x: 1040, y: 420 },
      { type: "theodolite_stand", x: 2050, y: 366 },
      { type: "balustrade", x: 2340, y: 416, width: 90 },
      { type: "lantern", x: 2520, y: 400 },
    ];

    this.initialFrescoes = [
      { x: 460, y: 500, radius: 11 },
      { x: 905, y: 440, radius: 11 },
      { x: 1390, y: 400, radius: 11 },
      { x: 1855, y: 340, radius: 11 },
      { x: 2210, y: 380, radius: 11 },
    ];

    this.plasterHazards = [
      { x: 710, y: 522, width: 48, height: 10 },
      { x: 1050, y: 452, width: 52, height: 10 },
      { x: 1650, y: 422, width: 48, height: 10 },
    ];

    this.goal = { x: 2450, y: 360, width: 56, height: 80 };
  }

  reset() {
    this.frescoes = this.initialFrescoes.map((f) => ({
      ...f,
      collected: false,
    }));
    for (const p of this.platforms) {
      if (p.style === "unstable") {
        p.state = "intact";
        p.timer = 2.0;
      }
    }
    for (const d of this.decorations) {
      if (d.type === "theodolite_stand") {
        d.activated = false;
      }
    }
    for (const h of this.plasterHazards) {
      if (h.baseX === undefined) {
        h.baseX = h.x;
        h.baseWidth = h.width;
        h.maxWidth = h.width + 56;
        h.dir = 1;
      }
      h.x = h.baseX;
      h.width = h.baseWidth;
      h.dir = 1;
    }
  }

  getActivePlatforms() {
    return this.platforms.filter((p) => p.state !== "gone");
  }

  get collectedCount() {
    return this.frescoes.filter((f) => f.collected).length;
  }

  get totalFrescoes() {
    return this.frescoes.length;
  }

  update(player, dt) {
    // Update unstable floor tiles
    for (const p of this.platforms) {
      if (p.style !== "unstable" || p.state === "gone") continue;

      // Check if player is standing on top of this tile
      const standingOn =
        player.onGround &&
        player.x + player.width > p.x &&
        player.x < p.x + p.width &&
        Math.abs(player.y + player.height - p.y) <= 2;

      if (standingOn && p.state === "intact") {
        p.state = "crumbling";
      }

      if (p.state === "crumbling") {
        p.timer -= dt;
        if (p.timer <= 0) {
          p.state = "gone";
        }
      }
    }

    // Spread & dry lime plaster hazards dynamically
    for (const h of this.plasterHazards) {
      const speed = 24;
      h.width += h.dir * speed * dt;
      h.x -= (h.dir * speed * dt) / 2;
      if (h.width >= h.maxWidth) {
        h.width = h.maxWidth;
        h.dir = -1;
      } else if (h.width <= h.baseWidth) {
        h.width = h.baseWidth;
        h.x = h.baseX;
        h.dir = 1;
      }
    }

    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    // Activate nearby Theodolite stations
    for (const d of this.decorations) {
      if (d.type === "theodolite_stand" && !d.activated) {
        const dx = px - (d.x + 12);
        const dy = py - (d.y + 22);
        if (dx * dx + dy * dy < 48 * 48) {
          d.activated = true;
          sound.playLaserActivate();
        }
      }
    }

    for (const f of this.frescoes) {
      if (f.collected) continue;
      const dx = px - f.x;
      const dy = py - f.y;
      if (dx * dx + dy * dy < (f.radius + 16) * (f.radius + 16)) {
        f.collected = true;
      }
    }

    const reachedGoal = player.intersects(this.goal);
    const hitPlaster = this.plasterHazards.some((h) => player.intersects(h));
    return { reachedGoal, hitPlaster };
  }

  draw(ctx, camera, time) {
    this.background.draw(ctx, camera, time);

    // Draw decorative props behind platforms/player
    this.drawDecorations(ctx, camera, time);

    // Draw platforms & walls
    for (const p of this.platforms) {
      if (p.state === "gone") continue;

      const shake =
        p.state === "crumbling" ? Math.sin(time * 45) * 3 : 0;
      const x = Math.round(p.x - camera.x + shake);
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
      } else if (p.style === "unstable") {
        const crumbling = p.state === "crumbling";
        const flash = crumbling && Math.floor(time * 12) % 2 === 0;
        ctx.fillStyle = flash ? "#d4533b" : "#8c6d53";
        ctx.fillRect(x, y, p.width, p.height);
        ctx.fillStyle = crumbling ? "#ffb36b" : "#bfa07a";
        ctx.fillRect(x, y, p.width, 4);

        // Cracks
        ctx.strokeStyle = "#2b1d18";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + p.width * 0.3, y + 2);
        ctx.lineTo(x + p.width * 0.35, y + p.height - 2);
        ctx.moveTo(x + p.width * 0.7, y + 2);
        ctx.lineTo(x + p.width * 0.65, y + p.height - 2);
        ctx.stroke();

        // Warning countdown bar when crumbling
        if (crumbling) {
          const ratio = Math.max(0, p.timer / 2.0);
          ctx.fillStyle = "#18141c";
          ctx.fillRect(x, y - 8, p.width, 4);
          ctx.fillStyle = ratio > 0.4 ? "#ffb36b" : "#e85d4a";
          ctx.fillRect(x, y - 8, Math.round(p.width * ratio), 4);
        }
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

    // Draw drying lime plaster hazards
    this.drawPlasterHazards(ctx, camera, time);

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

    // Draw destination door at end of Level 1
    const gx = Math.round(this.goal.x - camera.x);
    const gy = Math.round(this.goal.y - camera.y);

    // Warm golden doorway aura
    ctx.fillStyle = "rgba(201, 154, 73, 0.18)";
    ctx.fillRect(gx - 8, gy - 10, this.goal.width + 16, this.goal.height + 10);

    // Stone doorframe
    ctx.fillStyle = "#7a6a58";
    ctx.fillRect(gx, gy, this.goal.width, this.goal.height);
    ctx.fillStyle = "#c99a49";
    ctx.fillRect(gx - 4, gy - 6, this.goal.width + 8, 8);

    // Wooden double door panels
    ctx.fillStyle = "#6e4228";
    ctx.fillRect(gx + 8, gy + 10, this.goal.width - 16, this.goal.height - 10);
    ctx.strokeStyle = "#3d2314";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx + this.goal.width / 2, gy + 10);
    ctx.lineTo(gx + this.goal.width / 2, gy + this.goal.height);
    ctx.stroke();

    // Brass door handles
    ctx.fillStyle = "#ffe37a";
    ctx.fillRect(gx + this.goal.width / 2 - 6, gy + 44, 3, 6);
    ctx.fillRect(gx + this.goal.width / 2 + 3, gy + 44, 3, 6);
  }

  drawPlasterHazards(ctx, camera, time) {
    for (const h of this.plasterHazards) {
      const x = Math.round(h.x - camera.x);
      const y = Math.round(h.y - camera.y);

      // Caustic lime plaster pool
      ctx.fillStyle = "#e8e4d5";
      ctx.fillRect(x, y + 2, h.width, h.height - 2);
      ctx.fillStyle = "#d9c382";
      ctx.fillRect(x, y, h.width, 3);

      // Bubbling & drying lime steam wisps
      for (let i = 0; i < 3; i++) {
        const bx = x + 10 + ((i * 19 + Math.floor(time * 8)) % (h.width - 16));
        const by = y - 2 - ((time * 18 + i * 7) % 14);
        const alpha = 0.55 - ((time * 18 + i * 7) % 14) / 26;
        ctx.fillStyle = `rgba(244, 240, 224, ${Math.max(0, alpha)})`;
        ctx.beginPath();
        ctx.arc(bx, by, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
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
      } else if (d.type === "theodolite_stand") {
        // Wooden tripod legs
        ctx.strokeStyle = "#7a5236";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + 12, y + 14);
        ctx.lineTo(x + 2, y + 44);
        ctx.moveTo(x + 12, y + 14);
        ctx.lineTo(x + 22, y + 44);
        ctx.moveTo(x + 12, y + 14);
        ctx.lineTo(x + 12, y + 44);
        ctx.stroke();

        // Brass Theodolite head
        ctx.fillStyle = d.activated ? "#4ef2a1" : "#c99a49";
        ctx.fillRect(x + 4, y + 6, 16, 8);
        ctx.fillStyle = d.activated ? "#ffffff" : "#7fd4d8";
        ctx.fillRect(x + 18, y + 8, 5, 4);
      }
    }
  }
}
