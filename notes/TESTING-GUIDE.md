# Testing Guide - Phase 5

## Server is Running! ✓

The HTTP server is running on **http://localhost:8000**

---

## Quick Test URLs

1. **Automated Validation Tests** (Run this first!)
   ```
   http://localhost:8000/test-validation.html
   ```
   - This runs 10 automated tests
   - Checks module imports, effect instantiation, utilities
   - Should show "🎉 ALL TESTS PASSED!" if refactoring is successful

2. **Main Application**
   ```
   http://localhost:8000/index.html
   ```
   - Test all three effects manually
   - Follow the checklist in `notes/TestingChecklist.md`

---

## Testing Steps

### Step 1: Automated Tests (2 minutes)
1. Open `http://localhost:8000/test-validation.html` in browser
2. Check that all 10 tests pass:
   - ✓ Import utilities
   - ✓ Import effects
   - ✓ Instantiate Plasma effect
   - ✓ Instantiate Starfield effect
   - ✓ Instantiate Kaleidoscope effect (labelPrefix test)
   - ✓ EventManager cleanup
   - ✓ Color utility (hslToRgb)
   - ✓ Math utility (distance)
   - ✓ Math utility (averageTouchPosition)

3. **Expected result**: "🎉 ALL TESTS PASSED!"

### Step 2: Manual Functional Tests (10 minutes)
1. Open `http://localhost:8000/index.html`
2. Open browser DevTools (F12) → Console tab
3. Check for JavaScript errors (should be none)

#### Test Plasma:
- Controls should show: "Plasma Speed", "Plasma Intensity", "Plasma Resolution"
- Move sliders → animation should change
- Move mouse → pattern should follow cursor
- Check console for errors

#### Test Starfield:
- Switch to Starfield in dropdown
- Controls should show: "Speed", "Star Size", "Warp"
- Old Plasma controls should be gone
- Move sliders → stars should change
- Move mouse → stars should follow
- Try "Warp" slider → should create streak effect

#### Test Kaleidoscope:
- Switch to Kaleidoscope in dropdown
- **CRITICAL**: Check control labels:
  - Should see: "Plasma Speed", "Plasma Intensity", "Plasma Resolution"
  - Should see: "Slices", "Speed"
  - "Plasma Speed" and "Speed" should be DIFFERENT controls (Issue #2)
- Move all sliders → kaleidoscope should update
- Plasma controls should affect the kaleidoscope texture

### Step 3: Memory Leak Test (5 minutes)
1. Open DevTools → Console
2. Run this code to test event cleanup:
   ```javascript
   for (let i = 0; i < 100; i++) {
       document.getElementById('effect-select').value = 'Plasma';
       document.getElementById('effect-select').dispatchEvent(new Event('change'));
       document.getElementById('effect-select').value = 'Starfield';
       document.getElementById('effect-select').dispatchEvent(new Event('change'));
   }
   console.log('✓ Switched effects 200 times, check for errors above');
   ```
3. **Expected result**: No errors in console

4. Check Performance Monitor (optional):
   - DevTools → More Tools → Performance Monitor
   - Switch effects a few times
   - Event listeners count should stay stable (not growing)

### Step 4: Visual Regression (2 minutes)
- Compare each effect to the backup branch:
  ```bash
  # In another terminal (optional):
  git checkout pre-refactor-backup
  python -m http.server 9000
  # Open http://localhost:9000 to compare
  ```
- Effects should look **identical**

---

## Quick Validation Checklist

✓ **Automated tests pass** → Continue
✓ **No console errors** → Continue
✓ **All controls work** → Continue
✓ **Kaleidoscope shows "Plasma " prefix** → Issue #2 FIXED!
✓ **Effect switching works** → Continue
✓ **No memory leaks (100+ switches)** → Continue
✓ **Effects look the same** → Continue

→ **All checks pass?** → Phase 5 COMPLETE! → Proceed to Phase 6

---

## If Tests Fail

1. Check browser console for specific error
2. Check `notes/TestingChecklist.md` for detailed checklist
3. Compare against backup files (*.backup)
4. Review git diff to see what changed

---

## Server Management

**Stop the server:**
```bash
# Find the process
ps aux | grep python
# Kill it
kill <PID>
```

**Restart the server:**
```bash
python -m http.server 8000
```

---

## Next Steps

After all tests pass:
1. Mark Phase 5 as complete
2. Remove backup files (optional)
3. Proceed to Phase 6: Update Documentation
