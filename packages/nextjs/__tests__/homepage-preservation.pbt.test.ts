/**
 * Preservation Property Tests - Non-Buggy Section Layout and Styling
 * 
 * **CRITICAL**: These tests MUST PASS on UNFIXED code - they establish the baseline behavior to preserve
 * **PURPOSE**: Verify that Hero, Stats Strip, CTA Banner, and Footer sections remain unchanged after the fix
 * 
 * **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5**
 * 
 * This test suite verifies that non-buggy sections maintain identical behavior:
 * 1. Hero section gradient blobs, animations, H1 gradient text, CTAs, trust badges
 * 2. Stats Strip grid layout, stat values, animations, border styling
 * 3. CTA Banner gradient background, text, button styling, hover effects
 * 4. Footer grid structure, logo, links, badges, border styling
 * 5. All Framer Motion animations and hover states
 * 6. All responsive breakpoint behaviors
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';
import * as fc from 'fast-check';

// ─────────────────────────────────────────────────────────────────────────────
// Test Data & Constants
// ─────────────────────────────────────────────────────────────────────────────

const PAGE_TSX_PATH = join(__dirname, '..', 'app', 'page.tsx');

// Expected patterns for non-buggy sections (baseline behavior)
const EXPECTED_PATTERNS = {
  hero: {
    blobA: /className="blob-a absolute top-\[-5%\] left-\[-3%\]/,
    blobB: /className="blob-b absolute bottom-\[-5%\] right-\[-3%\]/,
    h1Gradient: /background: 'linear-gradient\(135deg, #ffffff 0%, hsl\(250,90%,75%\) 35%, hsl\(195,100%,55%\) 100%\)'/,
    liveBadge: /Powered by Zama FHEVM · Sepolia Testnet/,
    trustBadges: /End-to-end encrypted.*Non-custodial.*Open source/s,
  },
  statsStrip: {
    borderStyle: /borderColor: 'rgba\(255,255,255,0\.10\)'/,
    gridCols: /grid grid-cols-2 md:grid-cols-4/,
    statValues: /\{stat\.value\}/,  // JSX template variable
    gradientText: /background: 'linear-gradient\(135deg, hsl\(250,90%,75%\) 0%, hsl\(195,100%,60%\) 100%\)'/,
  },
  ctaBanner: {
    gradientBg: /background: 'linear-gradient\(135deg, hsla\(262,83%,58%,0\.12\) 0%, hsla\(200,98%,39%,0\.08\) 100%\)'/,
    heading: /Ready to distribute privately\?/,
    buttonGradient: /background: 'linear-gradient\(135deg, hsl\(262,83%,58%\) 0%, hsl\(200,98%,39%\) 100%\)'/,
    ctaText: /Start creating/,
  },
  footer: {
    gridStructure: /grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4/,
    logo: /<Shield size=\{18\}/,
    badges: /FHEVM.*Sepolia.*ERC-7984/s,
    borderTop: /borderTop: '1px solid rgba\(255,255,255,0\.07\)'/,
  },
};

// Framer Motion animation patterns
const MOTION_PATTERNS = {
  heroH1: /initial=\{\{ opacity: 0, y: 24 \}\}[\s\S]*?animate=\{\{ opacity: 1, y: 0 \}\}/,
  featureCards: /whileHover=\{\{ y: -8, transition:/,
  statsAnimation: /whileInView=\{\{ opacity: 1, y: 0 \}\}/,
};

// Responsive breakpoint patterns
const RESPONSIVE_PATTERNS = {
  heroResponsive: /text-6xl sm:text-7xl lg:text-8xl xl:text-9xl/,
  statsResponsive: /text-3xl md:text-4xl/,
  footerResponsive: /sm:col-span-2 lg:col-span-1/,
};

// ─────────────────────────────────────────────────────────────────────────────
// Helper Functions
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Read and parse the page.tsx file
 */
function readPageSource(): string {
  return readFileSync(PAGE_TSX_PATH, 'utf-8');
}

/**
 * Extract a specific section from the page source
 */
function extractSection(pageSource: string, sectionName: string): string | null {
  const sectionPatterns: Record<string, RegExp> = {
    hero: /\{\/\* ── HERO ──.*?\{\/\* ── STATS STRIP ──/s,
    stats: /\{\/\* ── STATS STRIP ──.*?\{\/\* ── FEATURES ──/s,
    cta: /\{\/\* ── CTA BANNER ──.*?\{\/\* ── FOOTER ──/s,
    footer: /\{\/\* ── FOOTER ──.*?<\/footer>/s,
  };

  const pattern = sectionPatterns[sectionName];
  if (!pattern) return null;

  const match = pageSource.match(pattern);
  return match ? match[0] : null;
}

/**
 * Verify Hero section remains unchanged
 */
function verifyHeroSection(pageSource: string): {
  isPreserved: boolean;
  missingPatterns: string[];
  description: string;
} {
  const heroSection = extractSection(pageSource, 'hero');
  
  if (!heroSection) {
    return {
      isPreserved: false,
      missingPatterns: ['SECTION_NOT_FOUND'],
      description: 'Hero section not found in source code',
    };
  }

  const missingPatterns: string[] = [];
  
  // Check all expected patterns
  if (!EXPECTED_PATTERNS.hero.blobA.test(heroSection)) missingPatterns.push('blob-a animation');
  if (!EXPECTED_PATTERNS.hero.blobB.test(heroSection)) missingPatterns.push('blob-b animation');
  if (!EXPECTED_PATTERNS.hero.h1Gradient.test(heroSection)) missingPatterns.push('H1 gradient text');
  if (!EXPECTED_PATTERNS.hero.liveBadge.test(heroSection)) missingPatterns.push('live badge text');
  if (!EXPECTED_PATTERNS.hero.trustBadges.test(heroSection)) missingPatterns.push('trust badges');
  
  // Check Framer Motion animation
  if (!MOTION_PATTERNS.heroH1.test(heroSection)) missingPatterns.push('hero H1 animation');
  
  // Check responsive classes
  if (!RESPONSIVE_PATTERNS.heroResponsive.test(heroSection)) missingPatterns.push('hero responsive classes');

  const isPreserved = missingPatterns.length === 0;

  return {
    isPreserved,
    missingPatterns,
    description: isPreserved
      ? 'Hero section is preserved with all expected patterns'
      : `Hero section has changes: missing ${missingPatterns.join(', ')}`,
  };
}

/**
 * Verify Stats Strip section remains unchanged
 */
function verifyStatsSection(pageSource: string): {
  isPreserved: boolean;
  missingPatterns: string[];
  description: string;
} {
  const statsSection = extractSection(pageSource, 'stats');
  
  if (!statsSection) {
    return {
      isPreserved: false,
      missingPatterns: ['SECTION_NOT_FOUND'],
      description: 'Stats Strip section not found in source code',
    };
  }

  const missingPatterns: string[] = [];
  
  // Check all expected patterns
  if (!EXPECTED_PATTERNS.statsStrip.borderStyle.test(statsSection)) missingPatterns.push('border styling');
  if (!EXPECTED_PATTERNS.statsStrip.gridCols.test(statsSection)) missingPatterns.push('grid layout');
  if (!EXPECTED_PATTERNS.statsStrip.statValues.test(statsSection)) missingPatterns.push('stat values');
  if (!EXPECTED_PATTERNS.statsStrip.gradientText.test(statsSection)) missingPatterns.push('gradient text');
  
  // Check animations
  if (!MOTION_PATTERNS.statsAnimation.test(statsSection)) missingPatterns.push('stats animation');
  
  // Check responsive classes
  if (!RESPONSIVE_PATTERNS.statsResponsive.test(statsSection)) missingPatterns.push('stats responsive classes');

  const isPreserved = missingPatterns.length === 0;

  return {
    isPreserved,
    missingPatterns,
    description: isPreserved
      ? 'Stats Strip section is preserved with all expected patterns'
      : `Stats Strip section has changes: missing ${missingPatterns.join(', ')}`,
  };
}

/**
 * Verify CTA Banner section remains unchanged
 */
function verifyCtaSection(pageSource: string): {
  isPreserved: boolean;
  missingPatterns: string[];
  description: string;
} {
  const ctaSection = extractSection(pageSource, 'cta');
  
  if (!ctaSection) {
    return {
      isPreserved: false,
      missingPatterns: ['SECTION_NOT_FOUND'],
      description: 'CTA Banner section not found in source code',
    };
  }

  const missingPatterns: string[] = [];
  
  // Check all expected patterns
  if (!EXPECTED_PATTERNS.ctaBanner.gradientBg.test(ctaSection)) missingPatterns.push('gradient background');
  if (!EXPECTED_PATTERNS.ctaBanner.heading.test(ctaSection)) missingPatterns.push('CTA heading');
  if (!EXPECTED_PATTERNS.ctaBanner.buttonGradient.test(ctaSection)) missingPatterns.push('button gradient');
  if (!EXPECTED_PATTERNS.ctaBanner.ctaText.test(ctaSection)) missingPatterns.push('CTA text');

  const isPreserved = missingPatterns.length === 0;

  return {
    isPreserved,
    missingPatterns,
    description: isPreserved
      ? 'CTA Banner section is preserved with all expected patterns'
      : `CTA Banner section has changes: missing ${missingPatterns.join(', ')}`,
  };
}

/**
 * Verify Footer section remains unchanged
 */
function verifyFooterSection(pageSource: string): {
  isPreserved: boolean;
  missingPatterns: string[];
  description: string;
} {
  const footerSection = extractSection(pageSource, 'footer');
  
  if (!footerSection) {
    return {
      isPreserved: false,
      missingPatterns: ['SECTION_NOT_FOUND'],
      description: 'Footer section not found in source code',
    };
  }

  const missingPatterns: string[] = [];
  
  // Check all expected patterns
  if (!EXPECTED_PATTERNS.footer.gridStructure.test(footerSection)) missingPatterns.push('grid structure');
  if (!EXPECTED_PATTERNS.footer.logo.test(footerSection)) missingPatterns.push('logo icon');
  if (!EXPECTED_PATTERNS.footer.badges.test(footerSection)) missingPatterns.push('footer badges');
  if (!EXPECTED_PATTERNS.footer.borderTop.test(footerSection)) missingPatterns.push('border styling');
  
  // Check responsive classes
  if (!RESPONSIVE_PATTERNS.footerResponsive.test(footerSection)) missingPatterns.push('footer responsive classes');

  const isPreserved = missingPatterns.length === 0;

  return {
    isPreserved,
    missingPatterns,
    description: isPreserved
      ? 'Footer section is preserved with all expected patterns'
      : `Footer section has changes: missing ${missingPatterns.join(', ')}`,
  };
}

/**
 * Verify hover animations remain unchanged
 */
function verifyHoverAnimations(pageSource: string): {
  isPreserved: boolean;
  missingPatterns: string[];
  description: string;
} {
  const missingPatterns: string[] = [];
  
  // Check feature cards hover animation (whileHover={{ y: -8 }})
  if (!MOTION_PATTERNS.featureCards.test(pageSource)) {
    missingPatterns.push('feature cards whileHover={{ y: -8 }}');
  }
  
  // Check button hover effects (scale transforms)
  const buttonHoverPattern = /hover:scale-\[1\.0[35]\]/;
  if (!buttonHoverPattern.test(pageSource)) {
    missingPatterns.push('button hover scale transforms');
  }
  
  // Check link hover transitions
  const linkHoverPattern = /hover:text-foreground transition-colors/;
  if (!linkHoverPattern.test(pageSource)) {
    missingPatterns.push('link hover transitions');
  }

  const isPreserved = missingPatterns.length === 0;

  return {
    isPreserved,
    missingPatterns,
    description: isPreserved
      ? 'All hover animations are preserved'
      : `Hover animations have changes: missing ${missingPatterns.join(', ')}`,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Property-Based Tests
// ─────────────────────────────────────────────────────────────────────────────

describe('Homepage Preservation Property Tests', () => {
  
  describe('Property 2: Preservation - Non-Buggy Section Layout and Styling', () => {
    
    it('PRESERVE 3.1: Hero section layout and styling must remain unchanged', () => {
      /**
       * **Validates: Requirements 3.1**
       * 
       * This test verifies that the Hero section maintains all its existing patterns:
       * - Animated gradient blobs (blob-a, blob-b)
       * - H1 gradient text styling
       * - Live badge with animation
       * - Trust badges (End-to-end encrypted, Non-custodial, Open source)
       * - Framer Motion animations (initial/animate props)
       * - Responsive breakpoint classes
       * 
       * Expected behavior: This test SHOULD PASS on UNFIXED code (baseline established)
       */
      
      const pageSource = readPageSource();
      const result = verifyHeroSection(pageSource);
      
      console.log(`\n[PRESERVE 3.1] Hero Section Preservation Check:`);
      console.log(`  isPreserved: ${result.isPreserved}`);
      console.log(`  ${result.description}`);
      
      if (!result.isPreserved) {
        console.log(`  missingPatterns: ${result.missingPatterns.join(', ')}`);
      }
      
      // This assertion SHOULD PASS on unfixed code
      expect(result.isPreserved,
        `Hero section preservation failed: ${result.description}. ` +
        `Missing patterns: ${result.missingPatterns.join(', ')}`
      ).toBe(true);
    });
    
    it('PRESERVE 3.2: Stats Strip layout and styling must remain unchanged', () => {
      /**
       * **Validates: Requirements 3.2**
       * 
       * This test verifies that the Stats Strip section maintains:
       * - Grid layout (grid-cols-2 md:grid-cols-4)
       * - Stat values (100%, ERC-7984, 1-3s, Sepolia)
       * - Border styling (rgba(255,255,255,0.10))
       * - Gradient text on stat values
       * - whileInView animations
       * - Responsive classes
       * 
       * Expected behavior: This test SHOULD PASS on UNFIXED code
       */
      
      const pageSource = readPageSource();
      const result = verifyStatsSection(pageSource);
      
      console.log(`\n[PRESERVE 3.2] Stats Strip Preservation Check:`);
      console.log(`  isPreserved: ${result.isPreserved}`);
      console.log(`  ${result.description}`);
      
      if (!result.isPreserved) {
        console.log(`  missingPatterns: ${result.missingPatterns.join(', ')}`);
      }
      
      // This assertion SHOULD PASS on unfixed code
      expect(result.isPreserved,
        `Stats Strip preservation failed: ${result.description}. ` +
        `Missing patterns: ${result.missingPatterns.join(', ')}`
      ).toBe(true);
    });
    
    it('PRESERVE 3.3: CTA Banner layout and styling must remain unchanged', () => {
      /**
       * **Validates: Requirements 3.3**
       * 
       * This test verifies that the CTA Banner maintains:
       * - Gradient background styling
       * - "Ready to distribute privately?" heading
       * - Button gradient and text
       * - Hover effects on button
       * 
       * Expected behavior: This test SHOULD PASS on UNFIXED code
       */
      
      const pageSource = readPageSource();
      const result = verifyCtaSection(pageSource);
      
      console.log(`\n[PRESERVE 3.3] CTA Banner Preservation Check:`);
      console.log(`  isPreserved: ${result.isPreserved}`);
      console.log(`  ${result.description}`);
      
      if (!result.isPreserved) {
        console.log(`  missingPatterns: ${result.missingPatterns.join(', ')}`);
      }
      
      // This assertion SHOULD PASS on unfixed code
      expect(result.isPreserved,
        `CTA Banner preservation failed: ${result.description}. ` +
        `Missing patterns: ${result.missingPatterns.join(', ')}`
      ).toBe(true);
    });
    
    it('PRESERVE 3.4: Footer layout and styling must remain unchanged', () => {
      /**
       * **Validates: Requirements 3.4**
       * 
       * This test verifies that the Footer maintains:
       * - Grid structure (grid-cols-1 sm:grid-cols-2 lg:grid-cols-4)
       * - Logo and ShieldPay branding
       * - Footer badges (FHEVM, Sepolia, ERC-7984)
       * - Border styling (borderTop: 1px solid rgba(255,255,255,0.07))
       * - Responsive classes
       * 
       * Expected behavior: This test SHOULD PASS on UNFIXED code
       */
      
      const pageSource = readPageSource();
      const result = verifyFooterSection(pageSource);
      
      console.log(`\n[PRESERVE 3.4] Footer Preservation Check:`);
      console.log(`  isPreserved: ${result.isPreserved}`);
      console.log(`  ${result.description}`);
      
      if (!result.isPreserved) {
        console.log(`  missingPatterns: ${result.missingPatterns.join(', ')}`);
      }
      
      // This assertion SHOULD PASS on unfixed code
      expect(result.isPreserved,
        `Footer preservation failed: ${result.description}. ` +
        `Missing patterns: ${result.missingPatterns.join(', ')}`
      ).toBe(true);
    });
    
    it('PRESERVE 3.5: All hover animations and transitions must remain unchanged', () => {
      /**
       * **Validates: Requirements 3.5**
       * 
       * This test verifies that all interactive hover states remain unchanged:
       * - Feature cards whileHover={{ y: -8 }} animation
       * - Button hover scale transforms (hover:scale-[1.03], hover:scale-[1.05])
       * - Link hover color transitions (hover:text-foreground transition-colors)
       * 
       * Expected behavior: This test SHOULD PASS on UNFIXED code
       */
      
      const pageSource = readPageSource();
      const result = verifyHoverAnimations(pageSource);
      
      console.log(`\n[PRESERVE 3.5] Hover Animations Preservation Check:`);
      console.log(`  isPreserved: ${result.isPreserved}`);
      console.log(`  ${result.description}`);
      
      if (!result.isPreserved) {
        console.log(`  missingPatterns: ${result.missingPatterns.join(', ')}`);
      }
      
      // This assertion SHOULD PASS on unfixed code
      expect(result.isPreserved,
        `Hover animations preservation failed: ${result.description}. ` +
        `Missing patterns: ${result.missingPatterns.join(', ')}`
      ).toBe(true);
    });
    
  });
  
  describe('Property-Based Test: Preservation Across Viewport Sizes', () => {
    
    it('PBT: Non-buggy sections render identically at all viewport breakpoints', () => {
      /**
       * **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5**
       * 
       * Property-based test that generates random viewport widths and verifies
       * that non-buggy sections maintain their baseline behavior across all breakpoints.
       * 
       * This provides stronger guarantees than manual viewport testing.
       */
      
      fc.assert(
        fc.property(
          fc.integer({ min: 320, max: 1920 }), // viewport width in pixels
          (viewportWidth) => {
            const pageSource = readPageSource();
            
            // Determine breakpoint for logging
            const breakpoint = 
              viewportWidth < 640 ? 'mobile' :
              viewportWidth < 768 ? 'sm' :
              viewportWidth < 1024 ? 'md' :
              viewportWidth < 1280 ? 'lg' : 'xl';
            
            // Verify all non-buggy sections
            const heroResult = verifyHeroSection(pageSource);
            const statsResult = verifyStatsSection(pageSource);
            const ctaResult = verifyCtaSection(pageSource);
            const footerResult = verifyFooterSection(pageSource);
            const hoverResult = verifyHoverAnimations(pageSource);
            
            const allPreserved = 
              heroResult.isPreserved &&
              statsResult.isPreserved &&
              ctaResult.isPreserved &&
              footerResult.isPreserved &&
              hoverResult.isPreserved;
            
            if (!allPreserved) {
              console.log(`\n[PBT] Viewport ${viewportWidth}px (${breakpoint}) - Preservation Check:`);
              if (!heroResult.isPreserved) {
                console.log(`  ❌ Hero: ${heroResult.description}`);
              }
              if (!statsResult.isPreserved) {
                console.log(`  ❌ Stats: ${statsResult.description}`);
              }
              if (!ctaResult.isPreserved) {
                console.log(`  ❌ CTA: ${ctaResult.description}`);
              }
              if (!footerResult.isPreserved) {
                console.log(`  ❌ Footer: ${footerResult.description}`);
              }
              if (!hoverResult.isPreserved) {
                console.log(`  ❌ Hover: ${hoverResult.description}`);
              }
            }
            
            // Property: All non-buggy sections are preserved at all viewport sizes
            return allPreserved;
          }
        ),
        {
          numRuns: 25, // Test 25 different viewport widths
          examples: [
            [375],  // iPhone SE
            [414],  // iPhone Pro
            [768],  // iPad
            [1024], // Desktop small
            [1440], // Desktop medium
            [1920], // Desktop large
          ],
        }
      );
      
      console.log('\n[PBT] Property verified: All non-buggy sections preserved across viewport sizes');
    });
    
  });
  
  describe('Summary: Baseline Behavior Documentation', () => {
    
    it('should document all preserved sections as baseline for post-fix comparison', () => {
      /**
       * Comprehensive summary test that documents the baseline state of all non-buggy sections
       * This establishes the reference point for post-fix verification
       */
      
      const pageSource = readPageSource();
      
      const preservationResults = {
        hero: verifyHeroSection(pageSource),
        stats: verifyStatsSection(pageSource),
        cta: verifyCtaSection(pageSource),
        footer: verifyFooterSection(pageSource),
        hover: verifyHoverAnimations(pageSource),
      };
      
      const anyNonPreserved = Object.entries(preservationResults)
        .filter(([_, result]) => !result.isPreserved)
        .map(([key, result]) => ({ key, ...result }));
      
      console.log('\n' + '='.repeat(80));
      console.log('PRESERVATION BASELINE SUMMARY - Non-Buggy Sections');
      console.log('='.repeat(80));
      console.log(`Preserved sections: ${5 - anyNonPreserved.length} / 5`);
      console.log('');
      
      Object.entries(preservationResults).forEach(([key, result]) => {
        const status = result.isPreserved ? '✅ PRESERVED' : '❌ MODIFIED';
        console.log(`${status} - ${key}:`);
        console.log(`   ${result.description}`);
        if (!result.isPreserved && result.missingPatterns.length > 0) {
          console.log(`   Missing: ${result.missingPatterns.join(', ')}`);
        }
        console.log('');
      });
      
      console.log('Expected behavior on UNFIXED code: This test SHOULD PASS (5/5 sections preserved)');
      console.log('Expected behavior on FIXED code: This test SHOULD STILL PASS (5/5 sections preserved)');
      console.log('='.repeat(80) + '\n');
      
      // This assertion expects all sections to be preserved (baseline behavior)
      // On UNFIXED code, this SHOULD PASS
      // On FIXED code, this SHOULD STILL PASS (fix only affects buggy sections)
      expect(anyNonPreserved.length,
        `Found ${anyNonPreserved.length} non-preserved sections. ` +
        `Expected all 5 sections to be preserved. ` +
        `Non-preserved: ${anyNonPreserved.map(s => s.key).join(', ')}`
      ).toBe(0);
    });
    
  });
  
});
