# Performance Baseline Instructions

## Quick Start

### 1. Start the server
```bash
python -m http.server 8000
```

### 2. Open in browser
Navigate to: `http://localhost:8000`

### 3. Open Developer Console
Press `F12` (or right-click → Inspect → Console)

### 4. Load the performance monitor
Copy and paste the entire contents of `test-performance.js` into the console and press Enter.

You should see instructions appear in the console.

### 5. Run each test

The monitor will automatically stop after 10 seconds and display results.

**Test 1: Plasma (128 resolution)**
```javascript
effectSelect.value = "Plasma";
effectSelect.dispatchEvent(new Event("change"));
perfMonitor.start();
```
Wait 10 seconds. Record "Average FPS" in `baseline-metrics.md`

**Test 2: Plasma (256 resolution)**
```javascript
// Manually change the Resolution slider to 256 in the UI
perfMonitor.reset(); perfMonitor.start();
```
Wait 10 seconds. Record result.

**Test 3: Starfield (1000 stars)**
```javascript
effectSelect.value = "Starfield";
effectSelect.dispatchEvent(new Event("change"));
perfMonitor.reset(); perfMonitor.start();
```
Wait 10 seconds. Record result.

**Test 4: Kaleidoscope (6 slices)**
```javascript
effectSelect.value = "Kaleidoscope";
effectSelect.dispatchEvent(new Event("change"));
// Manually set Slices slider to 6 in UI (should be default)
perfMonitor.reset(); perfMonitor.start();
```
Wait 10 seconds. Record result.

**Test 5: Kaleidoscope (20 slices)**
```javascript
// Manually change Slices slider to 20 in the UI
perfMonitor.reset(); perfMonitor.start();
```
Wait 10 seconds. Record result.

### 6. Record all results
Fill in the "Baseline Results" section in `notes/baseline-metrics.md`

### 7. Clean up (after recording)
Remove the performance monitor integration from main.js:
- Delete lines 95-99 (the perfMonitor code)
- Or keep it commented out for post-refactoring tests

---

## Notes

- Run tests with no other programs consuming CPU
- Close other browser tabs
- Disable browser extensions if possible
- Keep the browser window visible (not minimized)
- Let each test run the full 10 seconds
- Results will vary slightly between runs - this is normal

---

## Next Steps

After recording baseline:
1. Create backup branches (Step 0.2)
2. Begin refactoring (Phase 1)
