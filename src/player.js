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
    const bob = this.onGround && Math.abs(this.vx) > 10 ? Math.sin(this.animTimer) * 2 : 0;

    ctx.save();
    ctx.translate(sx + this.width / 2, sy + this.height / 2 + bob);
    ctx.scale(this.facing, 1);

    // Surveyor cloak / body
    ctx.fillStyle = "#3a4f66";
    ctx.fillRect(-11, -6, 22, 24);

    // Brass belt
    ctx.fillStyle = "#c99a49";
    ctx.fillRect(-11, 6, 22, 4);

    // Boots
    ctx.fillStyle = "#2b211c";
    ctx.fillRect(-10, 16, 8, 4);
    ctx.fillRect(2, 16, 8, 4);

    // Head
    ctx.fillStyle = "#f2cfb1";
    ctx.fillRect(-8, -17, 16, 12);

    // Eye
    ctx.fillStyle = "#18141c";
    ctx.fillRect(2, -13, 3, 3);

    // Surveyor's brimmed hat
    ctx.fillStyle = "#7a4932";
    ctx.fillRect(-13, -20, 26, 4);
    ctx.fillRect(-9, -26, 18, 6);

    // Theodolite brass lens on shoulder
    ctx.fillStyle = "#e0b65c";
    ctx.fillRect(6, -4, 8, 5);
    ctx.fillStyle = "#7fd4d8";
    ctx.fillRect(12, -3, 3, 3);

    ctx.restore();
  }
}
