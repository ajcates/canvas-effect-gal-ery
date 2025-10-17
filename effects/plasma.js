/**
 * @file This file contains the logic for the plasma effect.
 * The plasma effect is a classic demo scene effect that creates a colorful, animated pattern.
 * This implementation is optimized for performance by rendering the effect to a smaller off-screen canvas and then scaling it up.
 * It also supports multi-touch and dragging.
 */

import { createSliderControl } from './utils/controls.js';
import { EventManager } from './utils/events.js';
import { hslToRgb } from './utils/color.js';
import { distance } from './utils/math.js';

export class Plasma {
    /**
     * @param {HTMLCanvasElement} canvas The canvas element.
     * @param {CanvasRenderingContext2D} ctx The 2D rendering context of the canvas.
     * @param {HTMLElement} controls The container for the controls.
     * @param {Object} [options] Optional configuration
     * @param {string} [options.labelPrefix] Prefix for control labels (useful for Kaleidoscope)
     */
    constructor(canvas, ctx, controls, options = {}) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.controls = controls;
        this.time = 0;
        this.mouseX = 0;
        this.mouseY = 0;
        this.touches = [];

        // Solution to Issue #2 - Configurable label prefix for Kaleidoscope
        const labelPrefix = options.labelPrefix || '';

        // Create an off-screen canvas to render the plasma effect to.
        // This is done for performance reasons, as it is much faster to render to a smaller canvas and then scale it up.
        this.offscreenCanvas = document.createElement('canvas');
        this.offscreenCtx = this.offscreenCanvas.getContext('2d');

        // Initialize EventManager for automatic cleanup (Issue #3, #8)
        this.events = new EventManager(this.canvas);

        // Add controls using utility (Issue #1 - automatically sets properties)
        createSliderControl(this.controls, this, 'speed', `${labelPrefix}Speed`, 0.1, 5, 1, 0.1);
        createSliderControl(this.controls, this, 'intensity', `${labelPrefix}Intensity`, 1, 10, 5, 0.5);

        // Resolution control with onChange callback for resize
        createSliderControl(this.controls, this, 'resolution', `${labelPrefix}Resolution`, 16, 256, 128, 16, {
            onChange: () => {
                this.resize(this.canvas.width, this.canvas.height);
            }
        });
        createSliderControl(this.controls, this, 'swirl', `${labelPrefix}Swirl`, 0, 10, 0, 0.1);

        // Resize the canvas
        this.resize(this.canvas.width, this.canvas.height);

        // Add event listeners with automatic binding (Issue #3)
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
        // Scale the mouse coordinates to the resolution of the off-screen canvas.
        this.mouseX = e.clientX / this.canvas.width * this.resolution;
        this.mouseY = e.clientY / this.canvas.height * this.resolution;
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
    }

    /**
     * Updates the effect.
     * This function is called on every frame.
     */
    update() {
        // Increment the time to animate the effect.
        this.time += this.speed / 10;

        // If there are touches, update the mouse position to the average of the touches.
        if (this.touches.length > 0) {
            let totalX = 0;
            let totalY = 0;
            for (let i = 0; i < this.touches.length; i++) {
                totalX += this.touches[i].clientX;
                totalY += this.touches[i].clientY;
            }
            this.mouseX = (totalX / this.touches.length) / this.canvas.width * this.resolution;
            this.mouseY = (totalY / this.touches.length) / this.canvas.height * this.resolution;
        }
    }

    /**
     * Draws the effect.
     * @param {boolean} returnCanvas Whether to return the canvas or draw it to the main canvas.
     * @returns {HTMLCanvasElement | void} The off-screen canvas if returnCanvas is true, otherwise void.
     */
    draw(returnCanvas = false) {
        const imageData = this.offscreenCtx.createImageData(this.offscreenCanvas.width, this.offscreenCanvas.height);
        const data = imageData.data;

        // Iterate over each pixel of the off-screen canvas.
        for (let x = 0; x < this.offscreenCanvas.width; x++) {
            for (let y = 0; y < this.offscreenCanvas.height; y++) {
                // Calculate the plasma value for the current pixel.
                // This is done by taking the sine of the distance between the pixel and several points.
                // The points are moved over time to create the animation.
                // Using imported distance() function from utils/math.js
                const dx = x - this.offscreenCanvas.width / 2;
                const dy = y - this.offscreenCanvas.height / 2;
                const angle = this.swirl * Math.sqrt(dx * dx + dy * dy) / 100;
                const newX = x * Math.cos(angle) - y * Math.sin(angle);
                const newY = x * Math.sin(angle) + y * Math.cos(angle);

                const value = Math.sin(distance(newX + this.time, newY, this.mouseX, this.mouseY) / 8.0)
                    + Math.sin(distance(newX, newY, 64.0, 64.0) / 8.0)
                    + Math.sin(distance(newX, newY + this.time / 7, 192.0, 64.0) / 7.0)
                    + Math.sin(distance(newX, newY, 192.0, 100.0) / 8.0)
                    + Math.sin(distance(newX, newY + this.time / 2, 128.0, 192.0) / 8.0)
                    + Math.sin(distance(newX + this.time / 3, newY, 64.0, 192.0) / 7.0);

                const color = (4 + value) * 32;

                const index = (x + y * this.offscreenCanvas.width) * 4;
                const hue = (this.time * 10 + color) % 360;

                // Using imported hslToRgb() function from utils/color.js
                const rgb = hslToRgb(hue / 360, 1, 0.5);

                data[index] = rgb[0] * this.intensity;
                data[index + 1] = rgb[1] * this.intensity;
                data[index + 2] = rgb[2] * this.intensity;
                data[index + 3] = 255;
            }
        }

        this.offscreenCtx.putImageData(imageData, 0, 0);

        // If returnCanvas is true, return the off-screen canvas.
        // Otherwise, draw the off-screen canvas to the main canvas.
        if (returnCanvas) {
            return this.offscreenCanvas;
        } else {
            this.ctx.drawImage(this.offscreenCanvas, 0, 0, this.canvas.width, this.canvas.height);
        }
    }

    /**
     * Resizes the canvas.
     * @param {number} width The new width of the canvas.
     * @param {number} height The new height of the canvas.
     */
    resize(width, height) {
        this.canvas.width = width;
        this.canvas.height = height;
        this.offscreenCanvas.width = this.resolution;
        this.offscreenCanvas.height = this.resolution;
    }

    /**
     * Destroys the effect.
     * This function is called when the effect is switched.
     * Removes all event listeners and clears references (Issue #8)
     */
    destroy() {
        // EventManager automatically removes all listeners
        this.events.removeAll();

        // Clear references to prevent memory leaks (Issue #8)
        this.events = null;
        this.offscreenCanvas = null;
        this.offscreenCtx = null;
    }
}

// REMOVED METHODS (now in utilities):
// - addControl() - replaced by createSliderControl() from utils/controls.js
// - dist() - replaced by distance() from utils/math.js
// - hslToRgb() - replaced by hslToRgb() from utils/color.js
// - Manual event listener management - replaced by EventManager from utils/events.js
// - Manual .bind(this) calls - EventManager handles context binding automatically
