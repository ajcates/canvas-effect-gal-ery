/**
 * Mathematical Utility Functions
 * Common math operations for canvas effects
 */

/**
 * Calculate Euclidean distance between two points
 *
 * @param {number} x1 - First point x coordinate
 * @param {number} y1 - First point y coordinate
 * @param {number} x2 - Second point x coordinate
 * @param {number} y2 - Second point y coordinate
 * @returns {number} Distance between points
 *
 * @example
 * distance(0, 0, 3, 4)  // 5
 * distance(0, 0, 0, 0)  // 0
 */
export function distance(x1, y1, x2, y2) {
    const dx = x1 - x2;
    const dy = y1 - y2;
    return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Clamp a value between min and max
 *
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Clamped value
 *
 * @example
 * clamp(5, 0, 10)    // 5
 * clamp(-5, 0, 10)   // 0
 * clamp(15, 0, 10)   // 10
 */
export function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

/**
 * Linear interpolation between two values
 *
 * @param {number} start - Start value
 * @param {number} end - End value
 * @param {number} t - Interpolation factor [0, 1]
 * @returns {number} Interpolated value
 *
 * @example
 * lerp(0, 10, 0)     // 0
 * lerp(0, 10, 0.5)   // 5
 * lerp(0, 10, 1)     // 10
 */
export function lerp(start, end, t) {
    return start + (end - start) * t;
}

/**
 * Map a value from one range to another
 *
 * @param {number} value - Value to map
 * @param {number} inMin - Input range minimum
 * @param {number} inMax - Input range maximum
 * @param {number} outMin - Output range minimum
 * @param {number} outMax - Output range maximum
 * @returns {number} Mapped value
 *
 * @example
 * map(5, 0, 10, 0, 100)    // 50
 * map(0.5, 0, 1, -1, 1)    // 0
 */
export function map(value, inMin, inMax, outMin, outMax) {
    return (value - inMin) * (outMax - outMin) / (inMax - inMin) + outMin;
}

/**
 * Normalize a value to [0, 1] range
 *
 * @param {number} value - Value to normalize
 * @param {number} min - Range minimum
 * @param {number} max - Range maximum
 * @returns {number} Normalized value [0, 1]
 *
 * @example
 * normalize(5, 0, 10)     // 0.5
 * normalize(25, 0, 100)   // 0.25
 */
export function normalize(value, min, max) {
    return (value - min) / (max - min);
}

/**
 * Calculate average of touch positions (useful for multi-touch)
 *
 * @param {TouchList|Array} touches - Touch list from TouchEvent
 * @returns {{x: number, y: number}} Average position
 *
 * @example
 * averageTouchPosition(event.touches)  // {x: 150, y: 200}
 */
export function averageTouchPosition(touches) {
    if (!touches || touches.length === 0) {
        return { x: 0, y: 0 };
    }

    let totalX = 0;
    let totalY = 0;

    for (let i = 0; i < touches.length; i++) {
        totalX += touches[i].clientX;
        totalY += touches[i].clientY;
    }

    return {
        x: totalX / touches.length,
        y: totalY / touches.length
    };
}
