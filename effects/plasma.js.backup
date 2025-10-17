/**
 * @file This file contains the logic for the plasma effect.
 * The plasma effect is a classic demo scene effect that creates a colorful, animated pattern.
 * This implementation is optimized for performance by rendering the effect to a smaller off-screen canvas and then scaling it up.
 * It also supports multi-touch and dragging.
 */

export class Plasma {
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

        // Create an off-screen canvas to render the plasma effect to.
        // This is done for performance reasons, as it is much faster to render to a smaller canvas and then scale it up.
        this.offscreenCanvas = document.createElement('canvas');
        this.offscreenCtx = this.offscreenCanvas.getContext('2d');

        // Bind the event handlers to the class instance.
        this.onMouseMove = this.onMouseMove.bind(this);
        this.onTouchStart = this.onTouchStart.bind(this);
        this.onTouchMove = this.onTouchMove.bind(this);
        this.onTouchEnd = this.onTouchEnd.bind(this);

        // Add the controls for the plasma effect.
        this.addControl('speed', 'Speed', 0.1, 5, 1, 0.1);
        this.addControl('intensity', 'Intensity', 1, 10, 5, 0.5);
        this.addControl('resolution', 'Resolution', 16, 256, 128, 16);

        // Resize the canvas to the full size of the window.
        this.resize(this.canvas.width, this.canvas.height);

        // Add the event listeners.
        this.canvas.addEventListener('mousemove', this.onMouseMove);
        this.canvas.addEventListener('touchstart', this.onTouchStart);
        this.canvas.addEventListener('touchmove', this.onTouchMove);
        this.canvas.addEventListener('touchend', this.onTouchEnd);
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
            // If the resolution is changed, resize the off-screen canvas.
            if (id === 'resolution') {
                this.resize(this.canvas.width, this.canvas.height);
            }
        });

        container.appendChild(labelEl);
        container.appendChild(slider);
        this.controls.appendChild(container);

        this[id] = value;
    }

    /**
     * Calculates the distance between two points.
     * @param {number} a The x-coordinate of the first point.
     * @param {number} b The y-coordinate of the first point.
     * @param {number} c The x-coordinate of the second point.
     * @param {number} d The y-coordinate of the second point.
     * @returns {number} The distance between the two points.
     */
    dist(a, b, c, d) {
        return Math.sqrt((a - c) * (a - c) + (b - d) * (b - d));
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
                const value = Math.sin(this.dist(x + this.time, y, this.mouseX, this.mouseY) / 8.0)
                    + Math.sin(this.dist(x, y, 64.0, 64.0) / 8.0)
                    + Math.sin(this.dist(x, y + this.time / 7, 192.0, 64.0) / 7.0)
                    + Math.sin(this.dist(x, y, 192.0, 100.0) / 8.0)
                    + Math.sin(this.dist(x, y + this.time / 2, 128.0, 192.0) / 8.0)
                    + Math.sin(this.dist(x + this.time / 3, y, 64.0, 192.0) / 7.0);

                const color = (4 + value) * 32;

                const index = (x + y * this.offscreenCanvas.width) * 4;
                const hue = (this.time * 10 + color) % 360;
                const rgb = this.hslToRgb(hue / 360, 1, 0.5);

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
     * Converts an HSL color value to RGB. Conversion formula
     * adapted from http://en.wikipedia.org/wiki/HSL_color_space.
     * Assumes h, s, and l are contained in the set [0, 1] and
     * returns r, g, and b in the set [0, 255].
     *
     * @param   {number}  h       The hue
     * @param   {number}  s       The saturation
     * @param   {number}  l       The lightness
     * @return  {Array}           The RGB representation
     */
    hslToRgb(h, s, l) {
        let r, g, b;

        if (s == 0) {
            r = g = b = l; // achromatic
        } else {
            const hue2rgb = (p, q, t) => {
                if (t < 0) t += 1;
                if (t > 1) t -= 1;
                if (t < 1 / 6) return p + (q - p) * 6 * t;
                if (t < 1 / 2) return q;
                if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
                return p;
            };

            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1 / 3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1 / 3);
        }

        return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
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
     */
    destroy() {
        // Remove the event listeners to prevent memory leaks.
        this.canvas.removeEventListener('mousemove', this.onMouseMove);
        this.canvas.removeEventListener('touchstart', this.onTouchStart);
        this.canvas.removeEventListener('touchmove', this.onTouchMove);
        this.canvas.removeEventListener('touchend', this.onTouchEnd);
    }
}