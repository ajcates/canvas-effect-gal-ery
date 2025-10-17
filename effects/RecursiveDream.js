import { createSliderControl } from './utils/controls.js';
import { EventManager } from './utils/events.js';

export class RecursiveDream {
    static name = 'Recursive Dream';
    constructor(canvas, ctx, controls) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.controls = controls;
        this.events = new EventManager(this.canvas);
        this.hue = 0;
        this.lastTime = 0;
        this.mouseX = this.canvas.width / 2;

        createSliderControl(this.controls, this, 'depth', 'Depth', 1, 15, 10, 1);
        createSliderControl(this.controls, this, 'branches', 'Branches', 1, 10, 2, 1);
        createSliderControl(this.controls, this, 'lineWidth', 'Line Width', 0.1, 10, 2, 0.1);
        createSliderControl(this.controls, this, 'hueSpeed', 'Hue Speed', 0, 5, 1, 0.1);

        this.events.on('mousemove', this.onMouseMove, this);
        this.events.on('touchmove', this.onTouchMove, this);
    }

    onMouseMove(e) {
        this.mouseX = e.clientX;
    }

    onTouchMove(e) {
        if (e.touches.length > 0) {
            this.mouseX = e.touches[0].clientX;
        }
    }

    update() {
        this.hue += this.hueSpeed;
    }

    draw(timestamp) {
        if (!this.lastTime) this.lastTime = timestamp;
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        const angle = (this.mouseX / this.canvas.width) * Math.PI * 2;

        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.save();
        this.ctx.translate(this.canvas.width / 2, this.canvas.height);

        this.drawBranch(this.depth, angle);

        this.ctx.restore();
    }

    drawBranch(level, angle) {
        if (level < 0) return;

        const length = (this.canvas.height / this.depth) * (level / this.depth * 0.5 + 0.5);

        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        this.ctx.lineTo(0, -length);

        const branchHue = (this.hue + level * 20) % 360;
        this.ctx.strokeStyle = `hsl(${branchHue}, 100%, 50%)`;
        this.ctx.lineWidth = Math.max(0.1, level / this.depth * this.lineWidth);
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = `hsl(${branchHue}, 100%, 50%)`;
        this.ctx.stroke();

        this.ctx.translate(0, -length);

        if (this.branches > 1) {
            for (let i = 0; i < this.branches; i++) {
                this.ctx.save();
                const rotation = (i / (this.branches - 1) - 0.5) * angle * 2;
                this.ctx.rotate(rotation);
                this.drawBranch(level - 1, angle);
                this.ctx.restore();
            }
        } else if (this.branches === 1) {
            this.drawBranch(level - 1, angle);
        }
    }

    resize(width, height) {
        this.canvas.width = width;
        this.canvas.height = height;
    }

    destroy() {
        this.events.removeAll();
    }
}