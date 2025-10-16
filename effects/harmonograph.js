/**
 * @file Harmonograph effect - simulates multiple oscillating pendulums
 * Creates mesmerizing Lissajous curves and complex geometric patterns
 * through the interaction of harmonic oscillators with decay and phase shifts.
 */

import { createSliderControl } from './utils/controls.js';
import { EventManager } from './utils/events.js';
import { hslToRgb } from './utils/color.js';
import { clamp, lerp } from './utils/math.js';

export class Harmonograph {
    /**
     * @param {HTMLCanvasElement} canvas The canvas element.
     * @param {CanvasRenderingContext2D} ctx The 2D rendering context of the canvas.
     * @param {HTMLElement} controls The container for the controls.
     */
    constructor(canvas, ctx, controls) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.controls = controls;

        // Oscillator parameters (simulating pendulums)
        this.time = 0;
        this.points = [];
        this.maxPoints = 3000;
        this.mouseX = 0;
        this.mouseY = 0;
        this.touches = [];

        // Initialize EventManager
        this.events = new EventManager(this.canvas);

        // Oscillator controls (4 pendulums: 2 for X, 2 for Y)
        createSliderControl(this.controls, this, 'freqX1', 'Frequency X1', 0.5, 10, 2.1, 0.1);
        createSliderControl(this.controls, this, 'freqX2', 'Frequency X2', 0.5, 10, 3.0, 0.1);
        createSliderControl(this.controls, this, 'freqY1', 'Frequency Y1', 0.5, 10, 2.8, 0.1);
        createSliderControl(this.controls, this, 'freqY2', 'Frequency Y2', 0.5, 10, 3.3, 0.1);

        // Amplitude controls
        createSliderControl(this.controls, this, 'ampX1', 'Amplitude X1', 50, 400, 200, 10);
        createSliderControl(this.controls, this, 'ampX2', 'Amplitude X2', 50, 400, 200, 10);
        createSliderControl(this.controls, this, 'ampY1', 'Amplitude Y1', 50, 400, 200, 10);
        createSliderControl(this.controls, this, 'ampY2', 'Amplitude Y2', 50, 400, 200, 10);

        // Phase shifts
        createSliderControl(this.controls, this, 'phaseX1', 'Phase X1', 0, Math.PI * 2, 0, 0.1);
        createSliderControl(this.controls, this, 'phaseX2', 'Phase X2', 0, Math.PI * 2, Math.PI / 4, 0.1);
        createSliderControl(this.controls, this, 'phaseY1', 'Phase Y1', 0, Math.PI * 2, 0, 0.1);
        createSliderControl(this.controls, this, 'phaseY2', 'Phase Y2', 0, Math.PI * 2, Math.PI / 2, 0.1);

        // Decay (damping) - simulates friction
        createSliderControl(this.controls, this, 'decay', 'Decay', 0, 0.01, 0.002, 0.0005);

        // Visual controls
        createSliderControl(this.controls, this, 'speed', 'Speed', 0.1, 5, 1, 0.1);
        createSliderControl(this.controls, this, 'trailLength', 'Trail Length', 0.01, 1, 0.2, 0.01);
        createSliderControl(this.controls, this, 'lineWidth', 'Line Width', 0.5, 10, 2, 0.5);
        createSliderControl(this.controls, this, 'colorSpeed', 'Color Speed', 0, 10, 2, 0.5);
        createSliderControl(this.controls, this, 'symmetry', 'Symmetry', 1, 12, 1, 1);
        createSliderControl(this.controls, this, 'brightness', 'Brightness', 0.1, 1, 0.7, 0.1);

        // Interaction controls
        createSliderControl(this.controls, this, 'mouseInfluence', 'Mouse Influence', 0, 2, 0.5, 0.1);
        createSliderControl(this.controls, this, 'chaos', 'Chaos', 0, 1, 0, 0.05);

        // Add event listeners
        this.events.on('mousemove', this.onMouseMove, this);
        this.events.on('touchstart', this.onTouchStart, this);
        this.events.on('touchmove', this.onTouchMove, this);
        this.events.on('touchend', this.onTouchEnd, this);

        // Initialize points
        this.reset();
    }

    /**
     * Handles mouse move event
     */
    onMouseMove(e) {
        this.mouseX = (e.clientX - this.canvas.width / 2) / this.canvas.width;
        this.mouseY = (e.clientY - this.canvas.height / 2) / this.canvas.height;
    }

    /**
     * Handles touch start event
     */
    onTouchStart(e) {
        e.preventDefault();
        this.touches = e.touches;
    }

    /**
     * Handles touch move event
     */
    onTouchMove(e) {
        e.preventDefault();
        this.touches = e.touches;
        if (this.touches.length > 0) {
            this.mouseX = (this.touches[0].clientX - this.canvas.width / 2) / this.canvas.width;
            this.mouseY = (this.touches[0].clientY - this.canvas.height / 2) / this.canvas.height;
        }
    }

    /**
     * Handles touch end event
     */
    onTouchEnd(e) {
        e.preventDefault();
        this.touches = e.touches;
    }

    /**
     * Resets the harmonograph
     */
    reset() {
        this.points = [];
        this.time = 0;
    }

    /**
     * Calculates position using harmonic oscillators
     */
    calculatePosition(t) {
        // Add mouse influence and chaos
        const mouseInflX = this.mouseX * this.mouseInfluence;
        const mouseInflY = this.mouseY * this.mouseInfluence;
        const chaosX = this.chaos * Math.sin(t * 7.3) * 0.2;
        const chaosY = this.chaos * Math.cos(t * 5.7) * 0.2;

        // Calculate X position (sum of two damped oscillators)
        const dampingX1 = Math.exp(-this.decay * t);
        const dampingX2 = Math.exp(-this.decay * t * 1.1);
        const x = this.ampX1 * dampingX1 * Math.sin(this.freqX1 * t + this.phaseX1 + mouseInflX + chaosX)
                + this.ampX2 * dampingX2 * Math.sin(this.freqX2 * t + this.phaseX2 + mouseInflX * 0.5);

        // Calculate Y position (sum of two damped oscillators)
        const dampingY1 = Math.exp(-this.decay * t);
        const dampingY2 = Math.exp(-this.decay * t * 1.1);
        const y = this.ampY1 * dampingY1 * Math.sin(this.freqY1 * t + this.phaseY1 + mouseInflY + chaosY)
                + this.ampY2 * dampingY2 * Math.sin(this.freqY2 * t + this.phaseY2 + mouseInflY * 0.5);

        return { x, y };
    }

    /**
     * Updates the effect
     */
    update() {
        // Increment time
        this.time += 0.05 * this.speed;

        // Calculate new point
        const pos = this.calculatePosition(this.time);
        const hue = (this.time * this.colorSpeed * 10) % 360;

        this.points.push({
            x: pos.x,
            y: pos.y,
            hue: hue
        });

        // Limit points array size
        if (this.points.length > this.maxPoints) {
            this.points.shift();
        }

        // Reset if decay has diminished the pattern too much
        if (this.decay > 0 && this.time > 100 && Math.exp(-this.decay * this.time) < 0.01) {
            this.reset();
        }
    }

    /**
     * Draws the effect
     */
    draw() {
        // Create trail effect
        this.ctx.fillStyle = `rgba(0, 0, 0, ${this.trailLength})`;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.save();
        this.ctx.translate(this.canvas.width / 2, this.canvas.height / 2);

        // Draw with symmetry
        for (let sym = 0; sym < this.symmetry; sym++) {
            this.ctx.save();
            this.ctx.rotate((Math.PI * 2 * sym) / this.symmetry);

            // Draw the harmonograph path
            this.ctx.lineWidth = this.lineWidth;

            for (let i = 1; i < this.points.length; i++) {
                const point = this.points[i];
                const prevPoint = this.points[i - 1];

                // Calculate color with brightness
                const rgb = hslToRgb(point.hue / 360, 1, this.brightness * 0.5);
                const alpha = i / this.points.length; // Fade in effect

                this.ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;

                this.ctx.beginPath();
                this.ctx.moveTo(prevPoint.x, prevPoint.y);
                this.ctx.lineTo(point.x, point.y);
                this.ctx.stroke();

                // Optional: mirror effect for even more trippy visuals
                if (sym % 2 === 0 && this.symmetry > 1) {
                    this.ctx.scale(-1, 1);
                    this.ctx.beginPath();
                    this.ctx.moveTo(prevPoint.x, prevPoint.y);
                    this.ctx.lineTo(point.x, point.y);
                    this.ctx.stroke();
                    this.ctx.scale(-1, 1);
                }
            }

            this.ctx.restore();
        }

        this.ctx.restore();

        // Draw current point indicator
        if (this.points.length > 0) {
            const currentPoint = this.points[this.points.length - 1];
            this.ctx.save();
            this.ctx.translate(this.canvas.width / 2, this.canvas.height / 2);

            const rgb = hslToRgb(currentPoint.hue / 360, 1, this.brightness);
            this.ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.8)`;
            this.ctx.beginPath();
            this.ctx.arc(currentPoint.x, currentPoint.y, this.lineWidth * 2, 0, Math.PI * 2);
            this.ctx.fill();

            this.ctx.restore();
        }
    }

    /**
     * Resizes the canvas
     */
    resize(width, height) {
        this.canvas.width = width;
        this.canvas.height = height;
        this.reset();
    }

    /**
     * Destroys the effect
     */
    destroy() {
        this.events.removeAll();
        this.events = null;
        this.points = [];
    }
}
