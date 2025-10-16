/**
 * Performance Monitoring Tool
 *
 * This script measures FPS for each effect to establish a baseline
 * before refactoring. Run this in the browser console or add to main.js temporarily.
 *
 * Usage:
 * 1. Open the app in browser
 * 2. Open developer console (F12)
 * 3. Copy and paste this entire file into the console
 * 4. Follow the instructions that appear
 */

class PerformanceMonitor {
    constructor() {
        this.fps = 0;
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.samples = [];
        this.isRunning = false;
        this.sampleDuration = 10000; // 10 seconds
        this.startTime = 0;
    }

    start() {
        this.isRunning = true;
        this.samples = [];
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.startTime = performance.now();
        console.log('📊 Performance monitoring started...');
        console.log(`Will collect samples for ${this.sampleDuration / 1000} seconds`);
    }

    measure() {
        if (!this.isRunning) return;

        this.frameCount++;
        const currentTime = performance.now();

        // Calculate FPS every second
        if (currentTime >= this.lastTime + 1000) {
            this.fps = this.frameCount;
            this.samples.push(this.fps);
            console.log(`FPS: ${this.fps}`);
            this.frameCount = 0;
            this.lastTime = currentTime;
        }

        // Stop after sample duration
        if (currentTime - this.startTime >= this.sampleDuration) {
            this.stop();
        }
    }

    stop() {
        if (!this.isRunning) return;

        this.isRunning = false;
        const avg = this.getAverage();
        const min = Math.min(...this.samples);
        const max = Math.max(...this.samples);

        console.log('');
        console.log('📊 Performance Results:');
        console.log(`   Average FPS: ${avg.toFixed(2)}`);
        console.log(`   Min FPS: ${min}`);
        console.log(`   Max FPS: ${max}`);
        console.log(`   Samples: ${this.samples.length}`);
        console.log('');

        return { avg, min, max, samples: this.samples };
    }

    getAverage() {
        if (this.samples.length === 0) return 0;
        return this.samples.reduce((a, b) => a + b, 0) / this.samples.length;
    }

    reset() {
        this.samples = [];
        this.frameCount = 0;
        this.fps = 0;
        this.isRunning = false;
    }
}

// Create global monitor instance
window.perfMonitor = new PerformanceMonitor();

// Instructions
console.log('');
console.log('═══════════════════════════════════════════════════════════');
console.log('  Performance Baseline Measurement Tool');
console.log('═══════════════════════════════════════════════════════════');
console.log('');
console.log('📋 INSTRUCTIONS:');
console.log('');
console.log('1. First, integrate the monitor into your animation loop:');
console.log('   - Open main.js');
console.log('   - Add this line inside the animate() function:');
console.log('     perfMonitor.measure();');
console.log('');
console.log('2. Then, for EACH effect, run these commands in console:');
console.log('');
console.log('   // PLASMA (Resolution: 128)');
console.log('   effectSelect.value = "Plasma";');
console.log('   effectSelect.dispatchEvent(new Event("change"));');
console.log('   document.querySelector("#resolution").value = 128;');
console.log('   document.querySelector("#resolution").dispatchEvent(new Event("input"));');
console.log('   perfMonitor.start();');
console.log('   // Wait 10 seconds, results will auto-display');
console.log('');
console.log('   // PLASMA (Resolution: 256)');
console.log('   document.querySelector("#resolution").value = 256;');
console.log('   document.querySelector("#resolution").dispatchEvent(new Event("input"));');
console.log('   perfMonitor.reset(); perfMonitor.start();');
console.log('');
console.log('   // STARFIELD (1000 stars)');
console.log('   effectSelect.value = "Starfield";');
console.log('   effectSelect.dispatchEvent(new Event("change"));');
console.log('   perfMonitor.reset(); perfMonitor.start();');
console.log('');
console.log('   // KALEIDOSCOPE (6 slices)');
console.log('   effectSelect.value = "Kaleidoscope";');
console.log('   effectSelect.dispatchEvent(new Event("change"));');
console.log('   document.querySelector("#slices").value = 6;');
console.log('   document.querySelector("#slices").dispatchEvent(new Event("input"));');
console.log('   perfMonitor.reset(); perfMonitor.start();');
console.log('');
console.log('   // KALEIDOSCOPE (20 slices)');
console.log('   document.querySelector("#slices").value = 20;');
console.log('   document.querySelector("#slices").dispatchEvent(new Event("input"));');
console.log('   perfMonitor.reset(); perfMonitor.start();');
console.log('');
console.log('3. Record the "Average FPS" for each test in notes/baseline-metrics.md');
console.log('');
console.log('═══════════════════════════════════════════════════════════');
console.log('');
console.log('✅ Monitor ready! Start with step 1 above.');
console.log('');
