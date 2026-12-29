export class Camera {
  constructor(viewWidth, viewHeight, worldWidth, worldHeight) {
    this.viewWidth = viewWidth;
    this.viewHeight = viewHeight;
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;
    this.x = 0;
    this.y = 0;
  }

  follow(target, dt) {
    const targetX = target.x + target.width / 2 - this.viewWidth / 2;
    const targetY = target.y + target.height / 2 - this.viewHeight * 0.55;

    const smooth = 1 - Math.exp(-8 * dt);
    this.x += (targetX - this.x) * smooth;
    this.y += (targetY - this.y) * smooth;

    this.x = Math.max(0, Math.min(this.x, this.worldWidth - this.viewWidth));
    this.y = Math.max(0, Math.min(this.y, this.worldHeight - this.viewHeight));
  }

  reset(target) {
    this.x = Math.max(
      0,
      Math.min(
        target.x + target.width / 2 - this.viewWidth / 2,
        this.worldWidth - this.viewWidth
      )
    );
    this.y = Math.max(
      0,
      Math.min(
        target.y + target.height / 2 - this.viewHeight * 0.55,
        this.worldHeight - this.viewHeight
      )
    );
  }
}
