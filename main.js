/**
 * @file This file contains the main logic for the visual effects gallery.
 * It handles the initialization of the application, the switching of effects, and the animation loop.
 */

import { Plasma } from './effects/plasma.js';
import { Starfield } from './effects/starfield.js';
import { Kaleidoscope } from './effects/kaleidoscope.js';
import { Polyrhythm } from './effects/polyrhythm.js';
import { Metaballs } from './effects/metaballs.js';
import { Harmonograph } from './effects/harmonograph.js';
import { RecursiveDream } from './effects/RecursiveDream.js';

// Get the canvas and its 2D rendering context.
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Get the sidebar and its elements.
const sidebar = document.getElementById('sidebar');
const toggleSidebar = document.getElementById('toggle-sidebar');
const effectSelect = document.getElementById('effect-select');
const controlsContainer = document.getElementById('controls');

// The currently active effect.
let currentEffect;

// An object containing all the available effects.
// The keys are the names of the effects, and the values are the effect classes.
const effects = {
    Plasma,
    Starfield,
    Kaleidoscope,
    Polyrhythm,
    Metaballs,
    Harmonograph,
    'Recursive Dream': RecursiveDream
};

/**
 * Initializes the application.
 * This function is called when the page is loaded.
 */
function init() {
    // Set the canvas to the full size of the window.
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Add the effects to the select element.
    // This allows the user to switch between the effects.
    for (const name in effects) {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        effectSelect.appendChild(option);
    }

    // Switch the effect when the select element changes.
    effectSelect.addEventListener('change', (e) => {
        switchEffect(e.target.value);
    });

    // Toggle the sidebar when the toggle button is clicked.
    toggleSidebar.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        toggleSidebar.textContent = sidebar.classList.contains('collapsed') ? '>' : '<';
    });

    // Switch to the default effect.
    switchEffect(effectSelect.value);

    // Start the animation loop.
    animate();
}

/**
 * Switches the current effect.
 * This function is called when the user selects a new effect from the select element.
 * @param {string} name The name of the effect to switch to.
 */
function switchEffect(name) {
    // Destroy the current effect if it exists.
    // This is important to prevent memory leaks.
    if (currentEffect) {
        currentEffect.destroy();
    }
    // Clear the controls container.
    controlsContainer.innerHTML = '';
    // Create a new instance of the selected effect.
    currentEffect = new effects[name](canvas, ctx, controlsContainer);
}

/**
 * The animation loop.
 * This function is called on every frame.
 */
function animate() {
    // Update and draw the current effect if it exists.
    if (currentEffect) {
        currentEffect.update();
        currentEffect.draw();
    }

    // TEMPORARY: Performance monitoring for baseline measurement
    // TODO: Remove this line after establishing baseline
    if (window.perfMonitor) {
        window.perfMonitor.measure();
    }

    // Request the next animation frame.
    // This creates a smooth animation.
    requestAnimationFrame(animate);
}

// Resize the canvas when the window is resized.
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    // Resize the current effect if it exists.
    if (currentEffect) {
        currentEffect.resize(canvas.width, canvas.height);
    }
});

// Initialize the application.
init();