/**
 * @file This file contains the logic for the kaleidoscope effect.
 * The kaleidoscope effect is a classic demo scene effect that creates a colorful, animated pattern.
 * This implementation is optimized for performance by using the plasma effect as a texture.
 * It also supports multi-touch and dragging.
 */

import { Plasma } from './plasma.js';
import { createSliderControl } from './utils/controls.js';
import { EventManager } from './utils/events.js';
import { averageTouchPosition } from './utils/math.js';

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

        // Create a new instance of the Plasma effect with labelPrefix (Issue #2)
        // This prefixes Plasma controls with "Plasma " to distinguish from Kaleidoscope controls
        this.plasma = new Plasma(canvas, ctx, controls, { labelPrefix: 'Plasma ' });

        // Initialize EventManager for automatic cleanup (Issue #3, #8)
        this.events = new EventManager(this.canvas);

        // Add controls using utility (Issue #1 - automatically sets properties)
        createSliderControl(this.controls, this, 'slices', 'Slices', 2, 20, 6, 1);
        createSliderControl(this.controls, this, 'speed', 'Speed', 0.001, 0.1, 0.01, 0.001);
        createSliderControl(this.controls, this, 'zoom', 'Zoom', 0.1, 5, 1, 0.1);
        createSliderControl(this.controls, this, 'sliceRotation', 'Slice Rotation', 0, 360, 0, 1);
        createSliderControl(this.controls, this, 'individualSliceRotation', 'Individual Slice Rotation', 0, 360, 0, 1);

        // Add event listeners with automatic binding (Issue #3)
        this.events.on('touchstart', this.onTouchStart, this);
        this.events.on('touchmove', this.onTouchMove, this);
        this.events.on('touchend', this.onTouchEnd, this);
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
            // Using imported averageTouchPosition() function from utils/math.js
            const avgPos = averageTouchPosition(this.touches);
            this.plasma.mouseX = avgPos.x / this.canvas.width * this.plasma.resolution;
            this.plasma.mouseY = avgPos.y / this.canvas.height * this.plasma.resolution;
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

        this.ctx.scale(this.zoom, this.zoom);

        const sliceAngle = Math.PI * 2 / this.slices;

        // Draw each slice of the kaleidoscope.
        for (let i = 0; i < this.slices; i++) {
            this.ctx.save();
            this.ctx.rotate(i * sliceAngle + this.sliceRotation * Math.PI / 180);
            this.ctx.beginPath();
            this.ctx.moveTo(0, 0);
            this.ctx.arc(0, 0, this.canvas.width, 0, sliceAngle);
            this.ctx.closePath();
            this.ctx.clip();

            this.ctx.rotate(this.angle + i * this.individualSliceRotation * Math.PI / 180);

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
     * Removes all event listeners and clears references (Issue #8)
     */
    destroy() {
        // Destroy the plasma effect first
        this.plasma.destroy();

        // EventManager automatically removes all listeners
        this.events.removeAll();

        // Clear references to prevent memory leaks (Issue #8)
        this.events = null;
        this.plasma = null;
    }
}

// REMOVED METHODS (now in utilities):
// - addControl() - replaced by createSliderControl() from utils/controls.js
// - Manual .bind(this) calls - EventManager handles context binding automatically
// - Touch averaging logic - replaced by averageTouchPosition() from utils/math.js
// - Manual event listener management - replaced by EventManager from utils/events.js
