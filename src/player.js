import { sound } from "./sound.js";

const MOVE_ACCEL = 2200;
const MOVE_DECEL = 2600;
const MAX_SPEED = 290;
const GRAVITY = 1550;
const MAX_FALL_SPEED = 780;
const JUMP_VELOCITY = -575;
const COYOTE_TIME = 0.1;
const JUMP_BUFFER_TIME = 0.12;

export class Player {
  constructor(x, y) {
    this.spawnX = x;
    this.spawnY = y;
    this.width = 28;
    this.height = 40;
    this.reset();
  }

  reset() {
    this.x = this.spawnX;
    this.y = this.spawnY;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.facing = 1;
    this.animTimer = 0;
  }

  update(dt, input, platforms) {
    const moveLeft = input.isAnyDown(["ArrowLeft", "KeyA"]);
    const moveRight = input.isAnyDown(["ArrowRight", "KeyD"]);
    const jumpHeld = input.isAnyDown(["Space", "ArrowUp", "KeyW"]);
    const jumpPressed = input.wasAnyPressed(["Space", "ArrowUp", "KeyW"]);

    let dir = 0;
    if (moveLeft) dir -= 1;
    if (moveRight) dir += 1;

    if (dir !== 0) {
      this.facing = dir;
      this.vx += dir * MOVE_ACCEL * dt;
      if (Math.abs(this.vx) > MAX_SPEED) {
        this.vx = dir * MAX_SPEED;
      }
    } else {
      const decel = MOVE_DECEL * dt;
      if (Math.abs(this.vx) <= decel) {
        this.vx = 0;
      } else {
        this.vx -= Math.sign(this.vx) * decel;
      }
    }

    if (this.onGround) {
      this.coyoteTimer = COYOTE_TIME;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (jumpPressed) {
      this.jumpBufferTimer = JUMP_BUFFER_TIME;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = JUMP_VELOCITY;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      sound.playJump();
    }

    // Variable jump height when releasing jump early
    if (!jumpHeld && this.vy < -180) {
      this.vy += GRAVITY * 1.8 * dt;
    }

    this.vy = Math.min(MAX_FALL_SPEED, this.vy + GRAVITY * dt);

    // Horizontal movement & collision
    this.x += this.vx * dt;
    for (const plat of platforms) {
      if (this.intersects(plat)) {
        if (this.vx > 0) {
          this.x = plat.x - this.width;
          this.vx = 0;
        } else if (this.vx < 0) {
          this.x = plat.x + plat.width;
          this.vx = 0;
        }
      }
    }

    // Vertical movement & collision
    this.y += this.vy * dt;
    this.onGround = false;
    for (const plat of platforms) {
      if (this.intersects(plat)) {
        if (this.vy > 0) {
          this.y = plat.y - this.height;
          this.vy = 0;
          this.onGround = true;
        } else if (this.vy < 0) {
          this.y = plat.y + plat.height;
          this.vy = 0;
        }
      }
    }

    if (Math.abs(this.vx) > 10 && this.onGround) {
      this.animTimer += dt * 10;
    } else {
      this.animTimer = 0;
    }
  }

  intersects(rect) {
    return (
      this.x < rect.x + rect.width &&
      this.x + this.width > rect.x &&
      this.y < rect.y + rect.height &&
      this.y + this.height > rect.y
    );
  }

  draw(ctx, camera) {
    const sx = Math.round(this.x - camera.x);
    const sy = Math.round(this.y - camera.y);
    const isRunning = this.onGround && Math.abs(this.vx) > 10;
    const bob = isRunning ? Math.sin(this.animTimer) * 2 : 0;
    const stride = isRunning ? Math.sin(this.animTimer) * 4 : 0;

    ctx.save();
    ctx.translate(sx + this.width / 2, sy + this.height / 2 + bob);
    ctx.scale(this.facing, 1);

    // Work trousers (denim) + animated stride
    ctx.fillStyle = "#2b4263";
    ctx.fillRect(-9, 8, 8, 10 + (stride > 0 ? 1 : 0));
    ctx.fillRect(1, 8, 8, 10 + (stride < 0 ? 1 : 0));

    // Sturdy work boots
    ctx.fillStyle = "#4a2e1b";
    ctx.fillRect(-10 - stride * 0.4, 16, 9, 4);
    ctx.fillRect(1 + stride * 0.4, 16, 9, 4);

    // Work shirt sleeves
    ctx.fillStyle = "#4c5a6b";
    ctx.fillRect(-12, -5, 24, 13);

    // High-visibility safety vest
    ctx.fillStyle = "#f26b1d";
    ctx.fillRect(-10, -6, 20, 14);

    // Reflective vest stripes
    ctx.fillStyle = "#e8f1f5";
    ctx.fillRect(-10, -1, 20, 2);
    ctx.fillRect(-10, 3, 20, 2);

    // Tool belt
    ctx.fillStyle = "#5c3b24";
    ctx.fillRect(-11, 6, 22, 3);
    ctx.fillStyle = "#c99a49";
    ctx.fillRect(-2, 6, 4, 3);

    // Head
    ctx.fillStyle = "#f2cfb1";
    ctx.fillRect(-8, -17, 16, 12);

    // Eye
    ctx.fillStyle = "#18141c";
    ctx.fillRect(2, -13, 3, 3);

    // Yellow construction hard hat
    ctx.fillStyle = "#f5c22e";
    ctx.fillRect(-10, -24, 20, 7);
    ctx.fillRect(-10, -19, 25, 3); // front brim
    ctx.fillStyle = "#ffe37a";
    ctx.fillRect(-7, -23, 12, 2); // highlight

    ctx.restore();
  }
}
