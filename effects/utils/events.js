/**
 * Event Management Utilities
 * Manages event listeners with automatic cleanup and context binding
 */

/**
 * Manages event listeners for a target element with automatic cleanup.
 * Handles binding context and prevents memory leaks.
 *
 * @example
 * class MyEffect {
 *     constructor(canvas) {
 *         this.events = new EventManager(canvas);
 *
 *         // Automatically binds to 'this' context
 *         this.events.on('mousemove', this.handleMouseMove, this);
 *         this.events.on('click', this.handleClick, this);
 *     }
 *
 *     handleMouseMove(e) {
 *         console.log(this); // Correctly bound to MyEffect instance
 *     }
 *
 *     destroy() {
 *         this.events.removeAll();
 *         this.events = null; // Prevent memory leaks
 *     }
 * }
 */
export class EventManager {
    /**
     * @param {EventTarget} target - The element to attach listeners to
     */
    constructor(target) {
        if (!target || typeof target.addEventListener !== 'function') {
            throw new Error('EventManager: target must be an EventTarget (element with addEventListener)');
        }
        this.target = target;
        this.handlers = new Map(); // Map<event, Array<{original, bound, options}>>
    }

    /**
     * Add an event listener with automatic context binding
     *
     * @param {string} event - Event name (e.g., 'mousemove', 'touchstart')
     * @param {Function} handler - Event handler function
     * @param {Object} [context] - Context to bind the handler to (usually 'this')
     * @param {Object} [options] - addEventListener options (capture, passive, etc.)
     *
     * @example
     * // Without context (handler must be pre-bound or arrow function)
     * events.on('click', (e) => console.log(e));
     *
     * @example
     * // With context (automatically binds)
     * events.on('mousemove', this.onMouseMove, this);
     */
    on(event, handler, context = null, options = null) {
        if (typeof handler !== 'function') {
            throw new Error('EventManager.on: handler must be a function');
        }

        // Bind handler to context if provided
        const boundHandler = context ? handler.bind(context) : handler;

        this.target.addEventListener(event, boundHandler, options);

        if (!this.handlers.has(event)) {
            this.handlers.set(event, []);
        }

        // Store both original and bound handler so we can remove by original reference
        this.handlers.get(event).push({
            original: handler,
            bound: boundHandler,
            options: options
        });
    }

    /**
     * Remove a specific event listener
     *
     * @param {string} event - Event name
     * @param {Function} handler - Original handler function (not the bound version)
     */
    off(event, handler) {
        if (!this.handlers.has(event)) {
            return;
        }

        const handlers = this.handlers.get(event);
        const index = handlers.findIndex(h => h.original === handler);

        if (index > -1) {
            const { bound, options } = handlers[index];
            this.target.removeEventListener(event, bound, options);
            handlers.splice(index, 1);

            if (handlers.length === 0) {
                this.handlers.delete(event);
            }
        }
    }

    /**
     * Remove all managed event listeners
     * Call this in effect's destroy() method to prevent memory leaks
     */
    removeAll() {
        for (const [event, handlers] of this.handlers) {
            handlers.forEach(({ bound, options }) => {
                this.target.removeEventListener(event, bound, options);
            });
        }
        this.handlers.clear();
    }

    /**
     * Get count of registered handlers (useful for debugging)
     * @returns {number}
     */
    getHandlerCount() {
        let count = 0;
        for (const handlers of this.handlers.values()) {
            count += handlers.length;
        }
        return count;
    }

    /**
     * Check if a specific event has listeners
     * @param {string} event - Event name
     * @returns {boolean}
     */
    has(event) {
        return this.handlers.has(event) && this.handlers.get(event).length > 0;
    }
}
