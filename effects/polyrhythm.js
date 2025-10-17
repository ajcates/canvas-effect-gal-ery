/**
 * @file This file contains the logic for the Polyrhythm effect.
 * The Polyrhythm effect is a mesmerizing effect that draws a series of concentric circles that pulse and rotate at different speeds.
 * This implementation is optimized for performance by using a single canvas element and by minimizing the number of calculations per frame.
 * It also supports multi-touch and dragging.
 */

import { createSliderControl } from './utils/controls.js';
import { EventManager } from './utils/events.js';
import { hslToRgb } from './utils/color.js';

export class Polyrhythm {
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
        this.mouseX = 0;
        this.mouseY = 0;
        this.touches = [];

        // Initialize EventManager for automatic cleanup
        this.events = new EventManager(this.canvas);

        // Add controls
        createSliderControl(this.controls, this, 'numCircles', 'Circles', 1, 20, 10, 1);
        createSliderControl(this.controls, this, 'speed', 'Speed', 0.1, 5, 1, 0.1);
        createSliderControl(this.controls, this, 'pulseSpeed', 'Pulse Speed', 0.1, 5, 1, 0.1);
        createSliderControl(this.controls, this, 'motionTrail', 'Motion Trail', 0, 0.2, 0.1, 0.001);
        createSliderControl(this.controls, this, 'circleSize', 'Circle Size', 1, 20, 10, 1);
        createSliderControl(this.controls, this, 'individualCircleSize', 'Individual Circle Size', 0, 1, 0, 0.1);

        // Add event listeners
        this.events.on('mousemove', this.onMouseMove, this);
        this.events.on('touchstart', this.onTouchStart, this);
        this.events.on('touchmove', this.onTouchMove, this);
        this.events.on('touchend', this.onTouchEnd, this);
    }

    /**
     * Handles the mouse move event.
     * @param {MouseEvent} e The mouse event.
     */
    onMouseMove(e) {
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
    }

    /**
     * Handles the touch start event.
     * @param {TouchEvent} e The touch event.
     */
    onTouchStart(e) {
        e.preventDefault();
        this.touches = e.touches;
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
        this.time += this.speed / 100;

        if (this.touches.length > 0) {
            let totalX = 0;
            let totalY = 0;
            for (let i = 0; i < this.touches.length; i++) {
                totalX += this.touches[i].clientX;
                totalY += this.touches[i].clientY;
            }
            this.mouseX = totalX / this.touches.length;
            this.mouseY = totalY / this.touches.length;
        }
    }

    /**
     * Draws the effect.
     */
    draw() {
        this.ctx.globalCompositeOperation = 'source-over';
        this.ctx.fillStyle = `rgba(0, 0, 0, ${this.motionTrail})`;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.save();
        this.ctx.translate(this.mouseX, this.mouseY);

        for (let i = 0; i < this.numCircles; i++) {
            const radius = (this.canvas.width / this.numCircles) * i;
            const angle = this.time * (i + 1);
            const pulse = Math.sin(this.time * this.pulseSpeed + i * 0.1) * 0.5 + 0.5;

            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            const size = pulse * this.circleSize + i * this.individualCircleSize;

            const hue = (this.time * 10 + i * 10) % 360;
            const rgb = hslToRgb(hue / 360, 1, 0.5);

            this.ctx.fillStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
            this.ctx.beginPath();
            this.ctx.arc(x, y, size, 0, Math.PI * 2);
            this.ctx.fill();
        }

        this.ctx.restore();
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
