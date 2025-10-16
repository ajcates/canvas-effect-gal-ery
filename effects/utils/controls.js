/**
 * UI Control Utilities
 * Creates slider controls with automatic property binding and validation
 */

/**
 * Creates a slider control and adds it to the container.
 * The control automatically updates a target object's property when changed.
 *
 * @param {HTMLElement} container - The container to add the control to
 * @param {Object} target - The object whose property will be updated (e.g., the effect instance)
 * @param {string} property - The property name on the target object
 * @param {string} label - The display label for the control
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @param {number} defaultValue - Initial value
 * @param {number} step - Step increment
 * @param {Object} [options] - Additional options
 * @param {Function} [options.onChange] - Optional additional callback when value changes
 * @param {Function} [options.formatLabel] - Custom label formatter (value) => string
 * @returns {Object} Control interface with getValue, setValue, destroy methods
 * @throws {Error} If parameters are invalid
 *
 * @example
 * // Basic usage
 * createSliderControl(controlsDiv, this, 'speed', 'Speed', 0.1, 5, 1, 0.1);
 * // Now this.speed is automatically set to 1 and updates when slider moves
 *
 * @example
 * // With custom callback
 * createSliderControl(controlsDiv, this, 'resolution', 'Resolution', 16, 256, 128, 16, {
 *     onChange: (value) => {
 *         console.log('Resolution changed:', value);
 *         this.resize(this.canvas.width, this.canvas.height);
 *     }
 * });
 */
export function createSliderControl(container, target, property, label, min, max, defaultValue, step, options = {}) {
    // Validation
    if (!container || !(container instanceof HTMLElement)) {
        throw new Error('createSliderControl: container must be a valid HTMLElement');
    }
    if (!target || typeof target !== 'object') {
        throw new Error('createSliderControl: target must be an object');
    }
    if (typeof property !== 'string' || property.length === 0) {
        throw new Error('createSliderControl: property must be a non-empty string');
    }
    if (min >= max) {
        throw new Error(`createSliderControl: min (${min}) must be less than max (${max})`);
    }
    if (defaultValue < min || defaultValue > max) {
        throw new Error(`createSliderControl: defaultValue (${defaultValue}) must be between min (${min}) and max (${max})`);
    }
    if (step <= 0) {
        throw new Error(`createSliderControl: step (${step}) must be greater than 0`);
    }

    const sliderContainer = document.createElement('div');
    sliderContainer.classList.add('slider-container');

    const formatLabel = options.formatLabel || ((val) => `${label}: ${val}`);

    const labelEl = document.createElement('label');
    labelEl.setAttribute('for', `${property}-${Date.now()}`); // Unique ID
    labelEl.textContent = formatLabel(defaultValue);

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.id = labelEl.getAttribute('for');
    slider.min = min;
    slider.max = max;
    slider.value = defaultValue;
    slider.step = step;

    // Set initial value on target (automatic property setting)
    target[property] = defaultValue;

    const handleInput = (e) => {
        const newValue = parseFloat(e.target.value);
        labelEl.textContent = formatLabel(newValue);

        // Update target property
        target[property] = newValue;

        // Call optional onChange callback
        if (options.onChange) {
            try {
                options.onChange(newValue);
            } catch (error) {
                console.error(`Error in onChange callback for ${property}:`, error);
            }
        }
    };

    slider.addEventListener('input', handleInput);

    sliderContainer.appendChild(labelEl);
    sliderContainer.appendChild(slider);
    container.appendChild(sliderContainer);

    // Return control interface
    return {
        element: slider,
        getValue: () => parseFloat(slider.value),
        setValue: (newValue) => {
            if (newValue < min || newValue > max) {
                console.warn(`setValue: value ${newValue} out of range [${min}, ${max}], clamping`);
                newValue = Math.max(min, Math.min(max, newValue));
            }
            slider.value = newValue;
            target[property] = newValue;
            labelEl.textContent = formatLabel(newValue);
        },
        destroy: () => {
            slider.removeEventListener('input', handleInput);
            sliderContainer.remove();
        }
    };
}

/**
 * Helper function to create control with custom ID prefix
 * Useful when multiple effects need same-named controls
 *
 * @param {HTMLElement} container
 * @param {Object} target
 * @param {string} property
 * @param {string} label
 * @param {number} min
 * @param {number} max
 * @param {number} defaultValue
 * @param {number} step
 * @param {string} prefix - Prefix for the control (e.g., 'plasma', 'kaleidoscope')
 * @param {Object} [options]
 * @returns {Object} Control interface
 */
export function createPrefixedSliderControl(container, target, property, label, min, max, defaultValue, step, prefix, options = {}) {
    const prefixedProperty = `${prefix}_${property}`;
    return createSliderControl(container, target, prefixedProperty, label, min, max, defaultValue, step, options);
}
