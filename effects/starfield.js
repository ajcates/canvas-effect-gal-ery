/**
 * @file This file contains the logic for the starfield effect.
 * The starfield effect is a classic demo scene effect that creates the illusion of flying through a starfield.
 * This implementation is optimized for performance by using a single canvas element and by minimizing the number of calculations per frame.
 * It also supports multi-touch and dragging.
 */

export class Starfield {
    /**
     * @param {HTMLCanvasElement} canvas The canvas element.
     * @param {CanvasRenderingContext2D} ctx The 2D rendering context of the canvas.
     * @param {HTMLElement} controls The container for the controls.
     */
    constructor(canvas, ctx, controls) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.controls = controls;

        this.stars = [];
        this.numStars = 1000;
        this.mouseX = 0;
        this.mouseY = 0;
        this.touches = [];

        // Bind the event handlers to the class instance.
        this.onMouseMove = this.onMouseMove.bind(this);
        this.onTouchStart = this.onTouchStart.bind(this);
        this.onTouchMove = this.onTouchMove.bind(this);
        this.onTouchEnd = this.onTouchEnd.bind(this);

        // Add the controls for the starfield effect.
        this.addControl('speed', 'Speed', 0.1, 5, 1, 0.1);
        this.addControl('starSize', 'Star Size', 0.5, 5, 1.5, 0.1);
        this.addControl('warp', 'Warp', 0, 1, 0, 0.1);

        // Initialize the stars.
        this.initStars();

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
        // Scale the mouse coordinates to the range [-1, 1].
        this.mouseX = (e.clientX - this.canvas.width / 2) / (this.canvas.width / 2);
        this.mouseY = (e.clientY - this.canvas.height / 2) / (this.canvas.height / 2);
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
        });

        container.appendChild(labelEl);
        container.appendChild(slider);
        this.controls.appendChild(container);

        this[id] = value;
    }

    /**
     * Initializes the stars.
     * This function is called when the effect is first created and when the canvas is resized.
     */
    initStars() {
        for (let i = 0; i < this.numStars; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width - this.canvas.width / 2,
                y: Math.random() * this.canvas.height - this.canvas.height / 2,
                z: Math.random() * this.canvas.width,
                color: `hsl(${Math.random() * 360}, 100%, 80%)`
            });
        }
    }

    /**
     * Updates the effect.
     * This function is called on every frame.
     */
    update() {
        // If there are touches, update the mouse position to the average of the touches.
        if (this.touches.length > 0) {
            let totalX = 0;
            let totalY = 0;
            for (let i = 0; i < this.touches.length; i++) {
                totalX += this.touches[i].clientX;
                totalY += this.touches[i].clientY;
            }
            this.mouseX = ((totalX / this.touches.length) - this.canvas.width / 2) / (this.canvas.width / 2);
            this.mouseY = ((totalY / this.touches.length) - this.canvas.height / 2) / (this.canvas.height / 2);
        }

        // Update the position of each star.
        for (let i = 0; i < this.numStars; i++) {
            // The speed of the star is determined by the speed and warp controls.
            this.stars[i].z -= this.speed + this.warp * 10;
            // The direction of the star is determined by the mouse position.
            this.stars[i].x += this.mouseX * this.speed;
            this.stars[i].y += this.mouseY * this.speed;

            // If the star is out of bounds, reset it.
            if (this.stars[i].z < 1 || this.stars[i].x < -this.canvas.width/2 || this.stars[i].x > this.canvas.width/2 || this.stars[i].y < -this.canvas.height/2 || this.stars[i].y > this.canvas.height/2) {
                this.stars[i].z = this.canvas.width;
                this.stars[i].x = Math.random() * this.canvas.width - this.canvas.width / 2;
                this.stars[i].y = Math.random() * this.canvas.height - this.canvas.height / 2;
            }
            // Update the color of the star based on its z position.
            this.stars[i].color = `hsl(${(this.stars[i].z / this.canvas.width * 360)}, 100%, 80%)`;
        }
    }

    /**
     * Draws the effect.
     * This function is called on every frame.
     */
    draw() {
        // Clear the canvas.
        this.ctx.fillStyle = 'black';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.save();
        // Translate the origin to the center of the canvas.
        this.ctx.translate(this.canvas.width / 2, this.canvas.height / 2);

        // Draw each star.
        for (let i = 0; i < this.numStars; i++) {
            const star = this.stars[i];
            // The 3D position of the star is projected onto the 2D canvas.
            const k = this.canvas.width / star.z;
            const px = star.x * k;
            const py = star.y * k;

            const size = (1 - star.z / this.canvas.width) * this.starSize;

            this.ctx.fillStyle = star.color;
            // If warp is active, draw lines instead of circles to create a streaking effect.
            if (this.warp > 0) {
                this.ctx.strokeStyle = star.color;
                this.ctx.lineWidth = size;
                this.ctx.beginPath();
                this.ctx.moveTo(px, py);
                this.ctx.lineTo(px + px * this.warp, py + py * this.warp);
                this.ctx.stroke();
            } else {
                this.ctx.beginPath();
                this.ctx.arc(px, py, size, 0, Math.PI * 2);
                this.ctx.fill();
            }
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
        // Re-initialize the stars when the canvas is resized.
        this.initStars();
    }

    /**
     * Destroys the effect.
     * This function is called when the effect is switched.
     */
    destroy() {
        // Remove the event listeners to prevent memory leaks.
        this.stars = [];
        this.canvas.removeEventListener('mousemove', this.onMouseMove);
        this.canvas.removeEventListener('touchstart', this.onTouchStart);
        this.canvas.removeEventListener('touchmove', this.onTouchMove);
        this.canvas.removeEventListener('touchend', this.onTouchEnd);
    }
}