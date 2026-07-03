# Layout Centering Troubleshooting Guide

## Problem Statement
Content sections appear left-aligned instead of centered on ultra-wide screens (1920px+).

## Root Cause Analysis
The issue is a **Block Formatting Context mismatch** where sections have padding applied at different levels in the DOM hierarchy, causing inconsistent effective widths.

---

## Section-by-Section Analysis

### ✅ Section 1: Navbar
**File:** `packages/nextjs/components/Navbar.tsx`

**Current Structure:**
```tsx
<header className="sticky top-0 z-50...">
  <nav className="w-full h-16">
    <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
      {/* content */}
    </div>
  </nav>
</header>
```

**Status:** ✅ CORRECT
- `<nav>` is full width (`w-full`)
- Inner `<div>` has max-width constraint (`max-w-7xl`)
- Content is centered with `mx-auto`
- Horizontal padding (`px-4`) is on inner container

---

### ✅ Section 2: Hero Section
**File:** `packages/nextjs/app/page.tsx` (lines ~104-194)

**Current Structure:**
```tsx
<section className="relative min-h-[90vh] flex items-center justify-center px-4 sm:px-6 py-20 sm:py-24 overflow-hidden">
  <div className="relative max-w-4xl mx-auto text-center z-10 space-y-8">
    {/* content */}
  </div>
</section>
```

**Status:** ✅ CORRECT
- Section has padding at section level (`px-4 sm:px-6`)
- Inner container has `max-w-4xl mx-auto` for centering
- This works because hero is meant to have edge-to-edge background effects

---

### ✅ Section 3: Stats Strip
**File:** `packages/nextjs/app/page.tsx` (lines ~197-221)

**Current Structure:**
```tsx
<section className="border-y w-full" style={...}>
  <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 justify-items-center items-center">
    {/* stats */}
  </div>
</section>
```

**Status:** ✅ CORRECT
- Section is full width (`w-full`)
- Inner container has `max-w-6xl mx-auto px-4 sm:px-6 lg:px-8`
- Properly centered

---

### ✅ Section 4: Features Section
**File:** `packages/nextjs/app/page.tsx` (lines ~224-286)

**Current Structure:**
```tsx
<section className="w-full py-14 sm:py-24">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    {/* content */}
  </div>
</section>
```

**Status:** ✅ CORRECT
- Section is full width with only vertical padding (`w-full py-14 sm:py-24`)
- Inner container has `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- Properly centered

---

### ✅ Section 5: How It Works
**File:** `packages/nextjs/app/page.tsx` (lines ~289-357)

**Current Structure:**
```tsx
<section className="w-full py-14 sm:py-24">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    {/* content */}
  </div>
</section>
```

**Status:** ✅ CORRECT
- Section is full width with only vertical padding (`w-full py-14 sm:py-24`)
- Inner container has `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- Properly centered

---

### ✅ Section 6: CTA Banner
**File:** `packages/nextjs/app/page.tsx` (lines ~360-398)

**Current Structure:**
```tsx
<section className="py-16 md:py-28 w-full" style={...}>
  <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    {/* content */}
  </div>
</section>
```

**Status:** ✅ CORRECT
- Section is full width with only vertical padding
- Inner container has `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- Properly centered

---

### ✅ Section 7: Footer
**File:** `packages/nextjs/app/page.tsx` (lines ~403-end)

**Current Structure:**
```tsx
<footer className="w-full" style={...}>
  <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
    {/* content */}
  </div>
</footer>
```

**Status:** ✅ CORRECT
- Footer is full width
- Inner container has `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- Properly centered

---

## Additional Checks

### Check 1: Main Container
**File:** `packages/nextjs/app/page.tsx` (line ~100)

**Current Structure:**
```tsx
<main id="main-content" className="flex-1 w-full overflow-x-hidden">
```

**Status:** ✅ CORRECT
- `w-full` ensures main takes full width
- `overflow-x-hidden` prevents horizontal scroll

---

### Check 2: Root Container
**File:** `packages/nextjs/app/page.tsx` (line ~83)

**Current Structure:**
```tsx
<div className="flex min-h-screen flex-col bg-background text-foreground">
```

**Status:** ✅ CORRECT
- `flex flex-col` creates vertical layout
- No width constraints

---

### Check 3: Global CSS
**File:** `packages/nextjs/app/globals.css` (lines ~95-99)

**Current Structure:**
```css
html,
body {
  overflow-x: hidden;
  scroll-behavior: smooth;
}
```

**Status:** ✅ CORRECT
- `overflow-x: hidden` prevents horizontal scroll
- No max-width constraints

---

## Verification Steps

1. **Hard refresh the browser** (Ctrl+Shift+R) to clear cache
2. **Inspect each section** using browser DevTools:
   - Right-click on section → Inspect
   - Check computed width
   - Verify `margin: 0 auto` is applied to inner containers
3. **Test on different screen sizes:**
   - 1920px (Full HD)
   - 2560px (2K)
   - 3840px (4K)
4. **Verify alignment:**
   - All max-w-7xl containers should align vertically
   - Stats strip (max-w-6xl) should be slightly narrower but still centered

---

## Expected Result

All sections should now be perfectly centered with consistent alignment on all screen sizes, including ultra-wide displays.

---

## If Issue Persists

If content still appears left-aligned after these fixes:

1. Check browser zoom level (should be 100%)
2. Check for browser extensions that might inject CSS
3. Verify Tailwind CSS is generating all utility classes correctly:
   ```bash
   cd packages/nextjs
   npm run build
   ```
4. Check the generated CSS file size in `.next/static/css/` - should be ~50KB+
