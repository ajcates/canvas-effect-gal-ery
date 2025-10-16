# Refactoring Plan A: Base Class Architecture with Inheritance

## Overview
Introduce a `BaseEffect` class that contains all common functionality shared across effects. Each effect (Plasma, Starfield, Kaleidoscope) would extend this base class and only implement their unique rendering logic.

## Proposed Changes

### 1. Create BaseEffect Class
```javascript
// effects/BaseEffect.js
export class BaseEffect {
    constructor(canvas, ctx, controls) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.controls = controls;
        this.eventHandlers = new Map();
        this.controlValues = new Map();
    }

    // Common control creation
    addControl(id, label, min, max, value, step) { /* ... */ }

    // Common event handling
    addEventListener(event, handler) { /* ... */ }
    removeAllEventListeners() { /* ... */ }

    // Template methods to be overridden
    update() { throw new Error('Must implement update()'); }
    draw() { throw new Error('Must implement draw()'); }
    resize(width, height) { /* default implementation */ }

    // Common cleanup
    destroy() {
        this.removeAllEventListeners();
        this.controls.innerHTML = '';
    }
}
```

### 2. Refactor Existing Effects
Each effect extends `BaseEffect`:
```javascript
// effects/plasma.js
import { BaseEffect } from './BaseEffect.js';

export class Plasma extends BaseEffect {
    constructor(canvas, ctx, controls) {
        super(canvas, ctx, controls);
        // Plasma-specific initialization
    }

    update() { /* plasma logic */ }
    draw() { /* plasma rendering */ }
}
```

### 3. Extract Common Utilities
- Move `hslToRgb` to a `utils.js` module (used by both Plasma and potentially others)
- Create shared touch/mouse handling methods in BaseEffect
- Standardize the event binding pattern

## Benefits

### 1. Eliminates Code Duplication
- `addControl` method is currently duplicated across all 3 effects (100+ lines of identical code)
- Event handler binding pattern is repeated in every effect
- Common canvas/context setup is standardized

### 2. Easier Maintenance
- Bug fixes in common functionality only need to be made once
- Changes to the control UI system automatically apply to all effects
- Consistent behavior across all effects

### 3. Enforces Interface Contract
- Base class ensures all effects implement required methods
- New developers can see the expected interface clearly
- TypeScript could be added later with less effort

### 4. Simpler Effect Creation
- New effects only need ~30-50 lines of unique code
- Focus on the creative/visual logic, not boilerplate
- Faster to prototype new effects

### 5. Better Testing
- Test base functionality once
- Effect-specific tests can be smaller and more focused

## Downsides

### 1. Inheritance Limitations
- Classical inheritance is less flexible than composition
- If effects need different initialization patterns, the base class becomes complex
- Difficult to share functionality between only some effects (not all)

### 2. Increased Coupling
- Effects become dependent on the BaseEffect implementation
- Changes to BaseEffect could break all effects
- Harder to understand an effect in isolation

### 3. Hidden Complexity
- New developers need to understand both the base class and the specific effect
- Magic behavior can hide in the parent class
- Stack traces become longer and harder to debug

### 4. Rigid Structure
- All effects must follow the same lifecycle pattern
- Hard to deviate from the standard pattern for experimental effects
- May force awkward workarounds (like Kaleidoscope wrapping Plasma)

### 5. Over-Engineering Risk
- For a small project (3 effects), inheritance might be overkill
- Could make the codebase feel more "enterprisey" than necessary
- Vanilla JS simplicity is lost

## Implementation Effort
**Time Estimate:** 2-4 hours
- Low risk: Tests can verify behavior doesn't change
- Can be done incrementally (one effect at a time)

## Best For
- Projects expecting to add many more effects (10+)
- Teams with OOP background
- When strict interface contracts are valuable
