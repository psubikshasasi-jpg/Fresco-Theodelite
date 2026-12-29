export class InputHandler {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.justPressed = new Set();
    this.mouse = {
      x: 480,
      y: 270,
      down: false,
      justPressed: false,
    };

    window.addEventListener("keydown", (e) => {
      const code = e.code;
      if (
        code === "Space" ||
        code === "ArrowUp" ||
        code === "ArrowDown" ||
        code === "ArrowLeft" ||
        code === "ArrowRight"
      ) {
        e.preventDefault();
      }
      if (!this.keys.has(code)) {
        this.justPressed.add(code);
      }
      this.keys.add(code);
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener("blur", () => {
      this.keys.clear();
      this.justPressed.clear();
      this.mouse.down = false;
      this.mouse.justPressed = false;
    });

    if (this.canvas) {
      this.canvas.addEventListener("mousemove", (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
        this.mouse.y = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
      });

      this.canvas.addEventListener("mousedown", (e) => {
        if (e.button === 0) {
          if (!this.mouse.down) {
            this.mouse.justPressed = true;
          }
          this.mouse.down = true;
        }
      });

      window.addEventListener("mouseup", (e) => {
        if (e.button === 0) {
          this.mouse.down = false;
        }
      });
    }
  }

  isDown(code) {
    return this.keys.has(code);
  }

  isAnyDown(codes) {
    return codes.some((code) => this.keys.has(code));
  }

  wasPressed(code) {
    return this.justPressed.has(code);
  }

  wasAnyPressed(codes) {
    return codes.some((code) => this.justPressed.has(code));
  }

  endFrame() {
    this.justPressed.clear();
    this.mouse.justPressed = false;
  }
}
