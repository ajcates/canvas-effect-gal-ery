/**
 * Color Conversion Utilities
 * Functions for converting between color spaces
 */

/**
 * Converts HSL color values to RGB
 * Adapted from http://en.wikipedia.org/wiki/HSL_color_space
 *
 * @param {number} h - Hue [0, 1]
 * @param {number} s - Saturation [0, 1]
 * @param {number} l - Lightness [0, 1]
 * @returns {Array<number>} RGB values [0, 255]
 *
 * @example
 * hslToRgb(0, 1, 0.5)     // Red: [255, 0, 0]
 * hslToRgb(0.33, 1, 0.5)  // Green: [0, 255, 0]
 * hslToRgb(0.66, 1, 0.5)  // Blue: [0, 0, 255]
 */
export function hslToRgb(h, s, l) {
    // Edge case handling
    if (typeof h !== 'number' || typeof s !== 'number' || typeof l !== 'number') {
        console.warn('hslToRgb: non-numeric input, defaulting to black');
        return [0, 0, 0];
    }

    // Clamp values to valid range
    h = Math.max(0, Math.min(1, h));
    s = Math.max(0, Math.min(1, s));
    l = Math.max(0, Math.min(1, l));

    let r, g, b;

    if (s === 0) {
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
 * Converts RGB to hex color string
 *
 * @param {number} r - Red [0, 255]
 * @param {number} g - Green [0, 255]
 * @param {number} b - Blue [0, 255]
 * @returns {string} Hex color string (e.g., "#ff0000")
 *
 * @example
 * rgbToHex(255, 0, 0)     // "#ff0000"
 * rgbToHex(0, 255, 0)     // "#00ff00"
 */
export function rgbToHex(r, g, b) {
    // Clamp and round values
    r = Math.round(Math.max(0, Math.min(255, r)));
    g = Math.round(Math.max(0, Math.min(255, g)));
    b = Math.round(Math.max(0, Math.min(255, b)));

    return "#" + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? "0" + hex : hex;
    }).join('');
}

/**
 * Converts RGB to HSL
 *
 * @param {number} r - Red [0, 255]
 * @param {number} g - Green [0, 255]
 * @param {number} b - Blue [0, 255]
 * @returns {Array<number>} HSL values [0, 1]
 *
 * @example
 * rgbToHsl(255, 0, 0)     // Red: [0, 1, 0.5]
 * rgbToHsl(0, 255, 0)     // Green: [0.33, 1, 0.5]
 */
export function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
        h = s = 0; // achromatic
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    return [h, s, l];
}
