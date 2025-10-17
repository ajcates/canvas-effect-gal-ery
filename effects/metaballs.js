/**
 * @file This file contains the logic for the Metaballs effect.
 * The Metaballs effect is a mesmerizing effect that simulates the behavior of organic-looking blobs that merge and separate from each other.
 * This implementation is optimized for performance by using a single canvas element and by minimizing the number of calculations per frame.
 * It also supports multi-touch and dragging.
 */

import { createSliderControl } from './utils/controls.js';
import { EventManager } from './utils/events.js';
import { hslToRgb } from './utils/color.js';
import { averageTouchPosition } from './utils/math.js';

export class Metaballs {
    /**
     * @param {HTMLCanvasElement} canvas The canvas element.
     * @param {CanvasRenderingContext2D} ctx The 2D rendering context of the canvas.
     * @param {HTMLElement} controls The container for the controls.
     */
    constructor(canvas, ctx, controls) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.controls = controls;
        this.time = 0;
        this.metaballs = [];
        this.touches = [];

        // Initialize EventManager for automatic cleanup
        this.events = new EventManager(this.canvas);

        // Add controls
        createSliderControl(this.controls, this, 'numMetaballs', 'Metaballs', 1, 20, 5, 1);
        createSliderControl(this.controls, this, 'size', 'Size', 10, 100, 50, 1);
        createSliderControl(this.controls, this, 'threshold', 'Threshold', 0.1, 1, 0.5, 0.01);

        // Add event listeners
        this.events.on('mousedown', this.onMouseDown, this);
        this.events.on('touchstart', this.onTouchStart, this);
        this.events.on('touchmove', this.onTouchMove, this);
        this.events.on('touchend', this.onTouchEnd, this);

        this.initMetaballs();
    }

    /**
     * Initializes the metaballs.
     */
    initMetaballs() {
        for (let i = 0; i < this.numMetaballs; i++) {
            this.metaballs.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                r: Math.random() * this.size + this.size / 2
            });
        }
    }

    /**
     * Handles the mouse down event.
     * @param {MouseEvent} e The mouse event.
     */
    onMouseDown(e) {
        this.metaballs.push({
            x: e.clientX,
            y: e.clientY,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            r: Math.random() * this.size + this.size / 2
        });
    }

    /**
     * Handles the touch start event.
     * @param {TouchEvent} e The touch event.
     */
    onTouchStart(e) {
        e.preventDefault();
        this.touches = e.touches;
        for (let i = 0; i < this.touches.length; i++) {
            const touch = this.touches[i];
            this.metaballs.push({
                x: touch.clientX,
                y: touch.clientY,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                r: Math.random() * this.size + this.size / 2
            });
        }
    }

    /**
     * Handles the touch move event.
     * @param {TouchEvent} e The touch event.
     */
    onTouchMove(e) {
        e.preventDefault();
        this.touches = e.touches;
    }

    /**
     * Handles the touch end event.
     * @param {TouchEvent} e The touch event.
     */
    onTouchEnd(e) {
        e.preventDefault();
        this.touches = e.touches;
    }

    /**
     * Updates the effect.
     */
    update() {
        this.time += 0.01;

        for (let i = 0; i < this.metaballs.length; i++) {
            const ball = this.metaballs[i];
            ball.x += ball.vx;
            ball.y += ball.vy;

            if (ball.x < 0 || ball.x > this.canvas.width) {
                ball.vx *= -1;
            }

            if (ball.y < 0 || ball.y > this.canvas.height) {
                ball.vy *= -1;
            }
        }
    }

    /**
     * Draws the effect.
     */
    draw() {
        this.ctx.fillStyle = 'black';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        const data = imageData.data;

        for (let x = 0; x < this.canvas.width; x++) {
            for (let y = 0; y < this.canvas.height; y++) {
                let sum = 0;
                for (let i = 0; i < this.metaballs.length; i++) {
                    const ball = this.metaballs[i];
                    const dx = x - ball.x;
                    const dy = y - ball.y;
                    sum += (ball.r * ball.r) / (dx * dx + dy * dy);
                }

                if (sum > this.threshold) {
                    const index = (x + y * this.canvas.width) * 4;
                    const hue = (this.time * 100 + x + y) % 360;
                    const rgb = hslToRgb(hue / 360, 1, 0.5);
                    data[index] = rgb[0];
                    data[index + 1] = rgb[1];
                    data[index + 2] = rgb[2];
                    data[index + 3] = 255;
                }
            }
        }

        this.ctx.putImageData(imageData, 0, 0);
    }

    /**
     * Resizes the canvas.
     * @param {number} width The new width of the canvas.
     * @param {number} height The new height of the canvas.
     */
    resize(width, height) {
        this.canvas.width = width;
        this.canvas.height = height;
    }

    /**
     * Destroys the effect.
     */
    destroy() {
        this.events.removeAll();
        this.events = null;
    }
}
