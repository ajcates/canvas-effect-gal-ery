# Refactoring Plan B: Composition with Utility Modules

## Overview
Extract common functionality into small, focused utility modules that effects can import and use as needed. Keep effects as independent classes but eliminate duplication through composition rather than inheritance.

## Proposed Changes

### 1. Create Utility Modules

#### `effects/utils/controls.js`
```javascript
export function createControl(container, id, label, min, max, value, step, onChange) {
    const sliderContainer = document.createElement('div');
    sliderContainer.classList.add('slider-container');

    const labelEl = document.createElement('label');
    labelEl.setAttribute('for', id);
    labelEl.textContent = `${label}: ${value}`;

    const slider = document.createElement('input');
    slider.type = 'range';
    // ... setup slider

    slider.addEventListener('input', (e) => {
        const newValue = parseFloat(e.target.value);
        labelEl.textContent = `${label}: ${newValue}`;
        onChange(newValue);
    });

    container.appendChild(sliderContainer);
    return slider;
}
```

#### `effects/utils/events.js`
```javascript
export class EventManager {
    constructor(target) {
        this.target = target;
        this.handlers = new Map();
    }

    on(event, handler) {
        this.target.addEventListener(event, handler);
        if (!this.handlers.has(event)) {
            this.handlers.set(event, []);
        }
        this.handlers.get(event).push(handler);
    }

    removeAll() {
        for (const [event, handlers] of this.handlers) {
            handlers.forEach(handler => {
                this.target.removeEventListener(event, handler);
            });
        }
        this.handlers.clear();
    }
}
```

#### `effects/utils/color.js`
```javascript
export function hslToRgb(h, s, l) {
    // Shared color conversion utilities
}

export function rgbToHsl(r, g, b) {
    // Additional color utilities
}
```

#### `effects/utils/math.js`
```javascript
export function distance(x1, y1, x2, y2) {
    return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);
}

export function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

export function lerp(start, end, t) {
    return start + (end - start) * t;
}
```

### 2. Refactor Effects to Use Utilities

```javascript
// effects/plasma.js
import { createControl } from './utils/controls.js';
import { EventManager } from './utils/events.js';
import { hslToRgb } from './utils/color.js';
import { distance } from './utils/math.js';

export class Plasma {
    constructor(canvas, ctx, controls) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.controls = controls;
        this.events = new EventManager(canvas);

        // Use utility for controls
        createControl(controls, 'speed', 'Speed', 0.1, 5, 1, 0.1,
            (value) => this.speed = value);

        // Use utility for events
        this.events.on('mousemove', this.onMouseMove.bind(this));
    }

    draw() {
        // Use utility functions
        const dist = distance(x, y, this.mouseX, this.mouseY);
        const rgb = hslToRgb(hue / 360, 1, 0.5);
    }

    destroy() {
        this.events.removeAll();
    }
}
```

### 3. Optional: Add Effect Factory
```javascript
// effects/EffectFactory.js
export function createEffect(EffectClass, canvas, ctx, controls) {
    const effect = new EffectClass(canvas, ctx, controls);

    // Validate interface
    if (!effect.update || !effect.draw || !effect.destroy) {
        throw new Error('Effect must implement update, draw, and destroy');
    }

    return effect;
}
```

## Benefits

### 1. Maximum Flexibility
- Effects can pick and choose which utilities they need
- No forced structure or lifecycle
- Easy to add utilities that only some effects use
- Kaleidoscope can still compose Plasma naturally

### 2. Small, Testable Units
- Each utility module can be tested independently
- Pure functions (like `hslToRgb`, `distance`) are trivial to test
- Effects can be tested by mocking utilities

### 3. Better Code Organization
- Related functionality is grouped logically
- Easy to find color utilities, math utilities, etc.
- Clear separation of concerns

### 4. Gradual Adoption
- Can refactor one utility at a time
- Effects can adopt utilities at their own pace
- Low risk, incremental changes

### 5. Reusability Beyond Effects
- Utilities can be used in other parts of the app (future expansion)
- Controls utility could be used for app-level settings
- Math utilities useful for any canvas work

### 6. Maintains Vanilla JS Simplicity
- Still no build tools required
- ES6 modules work natively in browsers
- Clear imports make dependencies explicit

### 7. Future-Proof
- Easy to convert individual utilities to TypeScript later
- Can add JSDoc types for better IDE support
- Utilities could be extracted to npm packages

## Downsides

### 1. More Files to Manage
- Goes from 4 files to 10+ files
- Directory structure becomes more complex
- Need to remember where utilities live

### 2. Import Overhead
- More import statements at the top of each file
- Need to understand module relationships
- Circular dependency risk (though unlikely here)

### 3. Less Enforcement
- No guarantee effects use utilities consistently
- Could end up with a mix of utility usage and inline code
- Documentation important to guide developers

### 4. Potential Over-Abstraction
- Risk of creating utilities that are used only once
- Need discipline to avoid premature abstraction
- "Utils" folders can become dumping grounds

### 5. Debugging Complexity
- Stack traces span more files
- Harder to see full picture of an effect
- Need to jump between files when reading code

### 6. No Shared State Management
- If effects need to share state, utilities don't help
- Would need additional patterns (pub/sub, global state)

## Implementation Effort
**Time Estimate:** 3-5 hours
- Extract and test each utility module
- Update each effect to use utilities
- Can be done incrementally with low risk

## Best For
- Projects valuing flexibility and composition
- Teams familiar with functional programming patterns
- When you want to maintain vanilla JS simplicity
- Projects that may grow in multiple directions
