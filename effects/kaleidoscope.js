/**
 * @file This file contains the logic for the kaleidoscope effect.
 * The kaleidoscope effect is a classic demo scene effect that creates a colorful, animated pattern.
 * This implementation is optimized for performance by using the plasma effect as a texture.
 * It also supports multi-touch and dragging.
 */

import { Plasma } from './plasma.js';

export class Kaleidoscope {
    /**
     * @param {HTMLCanvasElement} canvas The canvas element.
     * @param {CanvasRenderingContext2D} ctx The 2D rendering context of the canvas.
     * @param {HTMLElement} controls The container for the controls.
     */
    constructor(canvas, ctx, controls) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.controls = controls;
        this.angle = 0;
        this.touches = [];

        // Create a new instance of the Plasma effect.
        this.plasma = new Plasma(canvas, ctx, controls);

        // Add the controls for the kaleidoscope effect.
        this.addControl('slices', 'Slices', 2, 20, 6, 1);
        this.addControl('speed', 'Speed', 0.001, 0.1, 0.01, 0.001);

        // Bind the event handlers to the class instance.
        this.onTouchStart = this.onTouchStart.bind(this);
        this.onTouchMove = this.onTouchMove.bind(this);
        this.onTouchEnd = this.onTouchEnd.bind(this);

        // Add the event listeners.
        this.canvas.addEventListener('touchstart', this.onTouchStart);
        this.canvas.addEventListener('touchmove', this.onTouchMove);
        this.canvas.addEventListener('touchend', this.onTouchEnd);
    }

    /**
     * Handles the touch start event.
     * @param {TouchEvent} e The touch event.
     */
    onTouchStart(e) {
        // Prevent the default touch behavior, which is to scroll the page.
        e.preventDefault();
        // Store the touches.
        this.touches = e.touches;
        // Pass the touch event to the plasma effect.
        this.plasma.onTouchStart(e);
    }

    /**
     * Handles the touch move event.
     * @param {TouchEvent} e The touch event.
     */
    onTouchMove(e) {
        // Prevent the default touch behavior, which is to scroll the page.
        e.preventDefault();
        // Store the touches.
        this.touches = e.touches;
        // Pass the touch event to the plasma effect.
        this.plasma.onTouchMove(e);
        // If there are touches, update the mouse position to the average of the touches.
        if (this.touches.length > 0) {
            let totalX = 0;
            let totalY = 0;
            for (let i = 0; i < this.touches.length; i++) {
                totalX += this.touches[i].clientX;
                totalY += this.touches[i].clientY;
            }
            this.plasma.mouseX = (totalX / this.touches.length) / this.canvas.width * this.plasma.resolution;
            this.plasma.mouseY = (totalY / this.touches.length) / this.canvas.height * this.plasma.resolution;
        }
    }

    /**
     * Handles the touch end event.
     * @param {TouchEvent} e The touch event.
     */
    onTouchEnd(e) {
        // Prevent the default touch behavior, which is to scroll the page.
        e.preventDefault();
        // Store the touches.
        this.touches = e.touches;
        // Pass the touch event to the plasma effect.
        this.plasma.onTouchEnd(e);
    }

    /**
     * Adds a control to the sidebar.
     * @param {string} id The id of the control.
     * @param {string} label The label for the control.
     * @param {number} min The minimum value of the control.
     * @param {number} max The maximum value of the control.
     * @param {number} value The initial value of the control.
     * @param {number} step The step value of the control.
     */
    addControl(id, label, min, max, value, step) {
        const container = document.createElement('div');
        container.classList.add('slider-container');

        const labelEl = document.createElement('label');
        labelEl.setAttribute('for', id);
        labelEl.textContent = `${label}: ${value}`;

        const slider = document.createElement('input');
        slider.type = 'range';
        slider.id = id;
        slider.min = min;
        slider.max = max;
        slider.value = value;
        slider.step = step;

        slider.addEventListener('input', (e) => {
            this[id] = parseFloat(e.target.value);
            labelEl.textContent = `${label}: ${this[id]}`;
        });

        container.appendChild(labelEl);
        container.appendChild(slider);
        this.controls.appendChild(container);

        this[id] = value;
    }

    /**
     * Updates the effect.
     * This function is called on every frame.
     */
    update() {
        // Increment the angle to rotate the kaleidoscope.
        this.angle += this.speed;
        // Update the plasma effect.
        this.plasma.update();
    }

    /**
     * Draws the effect.
     * This function is called on every frame.
     */
    draw() {
        // Draw the plasma effect to the off-screen canvas and get the canvas.
        const plasmaCanvas = this.plasma.draw(true);

        // Clear the canvas.
        this.ctx.fillStyle = 'black';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.save();
        // Translate the origin to the center of the canvas.
        this.ctx.translate(this.canvas.width / 2, this.canvas.height / 2);

        const sliceAngle = Math.PI * 2 / this.slices;

        // Draw each slice of the kaleidoscope.
        for (let i = 0; i < this.slices; i++) {
            this.ctx.save();
            this.ctx.rotate(i * sliceAngle);
            this.ctx.beginPath();
            this.ctx.moveTo(0, 0);
            this.ctx.arc(0, 0, this.canvas.width, 0, sliceAngle);
            this.ctx.closePath();
            this.ctx.clip();

            this.ctx.rotate(this.angle);
            // Flip every other slice to create the kaleidoscope effect.
            if (i % 2 !== 0) {
                this.ctx.scale(-1, 1);
            }

            // Draw the plasma canvas to the slice.
            this.ctx.drawImage(plasmaCanvas, -this.canvas.width / 2, -this.canvas.height / 2, this.canvas.width, this.canvas.height);
            this.ctx.restore();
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
        this.plasma.resize(width, height);
    }

    /**
     * Destroys the effect.
     * This function is called when the effect is switched.
     */
    destroy() {
        // Destroy the plasma effect.
        this.plasma.destroy();
        // Remove the event listeners to prevent memory leaks.
        this.canvas.removeEventListener('touchstart', this.onTouchStart);
        this.canvas.removeEventListener('touchmove', this.onTouchMove);
        this.canvas.removeEventListener('touchend', this.onTouchEnd);
    }
}