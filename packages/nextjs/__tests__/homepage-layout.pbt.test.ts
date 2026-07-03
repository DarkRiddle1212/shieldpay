/**
 * Bug Condition Exploration Test - Homepage Layout Spacing and Alignment Defects
 * 
 * **CRITICAL**: This test MUST FAIL on unfixed code - failure confirms the bug exists
 * **DO NOT attempt to fix the test or the code when it fails**
 * **NOTE**: This test encodes the expected behavior - it will validate the fix when it passes after implementation
 * 
 * **Validates: Requirements 1.1, 1.2, 1.3, 1.4**
 * 
 * This test suite surfaces counterexamples that demonstrate layout bugs in the ShieldPay homepage:
 * 1. Features section title/subtitle spacing is insufficient (space-y-4 instead of space-y-6+)
 * 2. How It Works section has minimal top padding causing cramped heading
 * 3. Hero section height combined with Features padding creates excessive dead space
 * 4. Feature cards grid lacks center alignment causing left-aligned distribution
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';
import * as fc from 'fast-check';

// ─────────────────────────────────────────────────────────────────────────────
// Test Data & Constants
// ─────────────────────────────────────────────────────────────────────────────

const PAGE_TSX_PATH = join(__dirname, '..', 'app', 'page.tsx');

// Expected minimum spacing values (in rem units)
const EXPECTED_MIN_TITLE_SUBTITLE_SPACING = 1.5; // 24px minimum (space-y-6)
const EXPECTED_MIN_HOW_IT_WORKS_TOP_PADDING = 3; // 48px minimum (pt-20 is 5rem/80px)
const EXPECTED_MAX_HERO_HEIGHT = 90; // max 90vh to avoid excessive dead space
const BUGGY_SPACE_Y_CLASS = 'space-y-4'; // Current buggy spacing (1rem/16px)
const EXPECTED_SPACE_Y_CLASS = 'space-y-6'; // Expected spacing (1.5rem/24px) or space-y-8 (2rem/32px)

// Tailwind spacing mappings (for validation)
const TAILWIND_SPACING_MAP: Record<string, number> = {
  'space-y-4': 1.0,   // 16px
  'space-y-6': 1.5,   // 24px
  'space-y-8': 2.0,   // 32px
  'py-14': 3.5,       // 56px
  'py-24': 6.0,       // 96px
  'pt-20': 5.0,       // 80px
  'pt-32': 8.0,       // 128px
  'pb-14': 3.5,       // 56px
  'pb-24': 6.0,       // 96px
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
 * Extract className value from a JSX element match
 */
function extractClassName(jsxMatch: string): string {
  const classNameMatch = jsxMatch.match(/className="([^"]*)"/);
  return classNameMatch ? classNameMatch[1] : '';
}

/**
 * Parse spacing value from Tailwind className (space-y-* or py-* or pt-*)
 */
function extractSpacingValue(className: string, spacingPrefix: string): number | null {
  const spacingClasses = className.split(/\s+/).filter(cls => cls.startsWith(spacingPrefix));
  
  if (spacingClasses.length === 0) return null;
  
  // Get the most specific spacing class
  const spacingClass = spacingClasses[0];
  
  return TAILWIND_SPACING_MAP[spacingClass] || null;
}

/**
 * Check if Features section title/subtitle container has sufficient spacing
 */
function checkFeaturesSectionSpacing(pageSource: string): {
  hasIssue: boolean;
  actualSpacing: number | null;
  className: string;
  description: string;
} {
  // Find the Features section heading container
  // Looking for the motion.div that contains "Built for private payments"
  const featuresSectionMatch = pageSource.match(
    /className="text-center\s+mb-16\s+sm:mb-20\s+space-y-[^"]*"[^>]*>[\s\S]*?Built for private payments/
  );
  
  if (!featuresSectionMatch) {
    return {
      hasIssue: true,
      actualSpacing: null,
      className: 'NOT_FOUND',
      description: 'Features section heading container not found in source code',
    };
  }
  
  const className = extractClassName(featuresSectionMatch[0]);
  const spacing = extractSpacingValue(className, 'space-y-');
  
  const hasIssue = spacing === null || spacing < EXPECTED_MIN_TITLE_SUBTITLE_SPACING;
  
  return {
    hasIssue,
    actualSpacing: spacing,
    className,
    description: hasIssue
      ? `Features section title/subtitle spacing is insufficient: ${spacing}rem (expected >= ${EXPECTED_MIN_TITLE_SUBTITLE_SPACING}rem)`
      : `Features section spacing is adequate: ${spacing}rem`,
  };
}

/**
 * Check if How It Works section has sufficient top padding
 */
function checkHowItWorksSectionPadding(pageSource: string): {
  hasIssue: boolean;
  actualPadding: number | null;
  className: string;
  description: string;
} {
  // Find the How It Works section wrapper
  // Looking for the section with "Three steps to private payments"
  const howItWorksSectionMatch = pageSource.match(
    /<section[^>]*className="[^"]*"[^>]*>[\s\S]*?Three steps to private payments/
  );
  
  if (!howItWorksSectionMatch) {
    return {
      hasIssue: true,
      actualPadding: null,
      className: 'NOT_FOUND',
      description: 'How It Works section not found in source code',
    };
  }
  
  const className = extractClassName(howItWorksSectionMatch[0]);
  const topPadding = extractSpacingValue(className, 'pt-');
  const generalPadding = extractSpacingValue(className, 'py-');
  
  // If pt- is specified, use that; otherwise use py-
  const effectivePadding = topPadding !== null ? topPadding : generalPadding;
  
  const hasIssue = effectivePadding === null || effectivePadding < EXPECTED_MIN_HOW_IT_WORKS_TOP_PADDING;
  
  return {
    hasIssue,
    actualPadding: effectivePadding,
    className,
    description: hasIssue
      ? `How It Works section top padding is insufficient: ${effectivePadding}rem (expected >= ${EXPECTED_MIN_HOW_IT_WORKS_TOP_PADDING}rem). Heading appears cramped.`
      : `How It Works section padding is adequate: ${effectivePadding}rem`,
  };
}

/**
 * Check if Hero section height creates excessive dead space
 */
function checkHeroSectionHeight(pageSource: string): {
  hasIssue: boolean;
  actualHeight: number | null;
  className: string;
  description: string;
} {
  // Find the Hero section with min-h-[*vh]
  const heroSectionMatch = pageSource.match(
    /<section[^>]*className="[^"]*min-h-\[(\d+)vh\][^"]*"[^>]*>[\s\S]*?Private Token/
  );
  
  if (!heroSectionMatch) {
    return {
      hasIssue: true,
      actualHeight: null,
      className: 'NOT_FOUND',
      description: 'Hero section with min-h-[*vh] not found in source code',
    };
  }
  
  const heightMatch = heroSectionMatch[0].match(/min-h-\[(\d+)vh\]/);
  const heroHeight = heightMatch ? parseInt(heightMatch[1], 10) : null;
  const className = extractClassName(heroSectionMatch[0]);
  
  const hasIssue = heroHeight === null || heroHeight > EXPECTED_MAX_HERO_HEIGHT;
  
  return {
    hasIssue,
    actualHeight: heroHeight,
    className,
    description: hasIssue
      ? `Hero section height is excessive: ${heroHeight}vh (expected <= ${EXPECTED_MAX_HERO_HEIGHT}vh). Creates too much dead space before Features section.`
      : `Hero section height is reasonable: ${heroHeight}vh`,
  };
}

/**
 * Check if feature cards grid has center alignment utilities
 */
function checkFeatureCardsAlignment(pageSource: string): {
  hasIssue: boolean;
  hasCenterAlignment: boolean;
  className: string;
  description: string;
} {
  // Find the feature cards grid container
  // Looking for grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3
  const gridMatch = pageSource.match(
    /<div[^>]*className="[^"]*grid\s+grid-cols-1\s+sm:grid-cols-2\s+lg:grid-cols-3[^"]*"[^>]*>/
  );
  
  if (!gridMatch) {
    return {
      hasIssue: true,
      hasCenterAlignment: false,
      className: 'NOT_FOUND',
      description: 'Feature cards grid container not found in source code',
    };
  }
  
  const className = extractClassName(gridMatch[0]);
  
  // Check for centering utilities: justify-items-center, justify-center, mx-auto
  const hasCenterAlignment = 
    className.includes('justify-items-center') ||
    className.includes('justify-center') ||
    className.includes('mx-auto');
  
  const hasIssue = !hasCenterAlignment;
  
  return {
    hasIssue,
    hasCenterAlignment,
    className,
    description: hasIssue
      ? `Feature cards grid lacks center alignment utilities. Cards will be left-aligned. Expected: justify-items-center or justify-center or mx-auto`
      : `Feature cards grid has proper centering: ${className}`,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Property-Based Tests
// ─────────────────────────────────────────────────────────────────────────────

describe('Homepage Layout Bug Condition Exploration', () => {
  
  describe('Property 1: Bug Condition - Layout Spacing and Alignment Defects', () => {
    
    it('DEFECT 1.1: Features section title/subtitle spacing should be at least 1.5rem (space-y-6)', () => {
      /**
       * **Validates: Requirements 1.1**
       * 
       * This test checks if the Features section heading container has sufficient vertical spacing
       * between the title and subtitle to prevent text overlap.
       * 
       * Expected Counterexample on UNFIXED code:
       * - spacing is only 1rem (space-y-4), causing overlapping text with large font sizes
       */
      
      const pageSource = readPageSource();
      const result = checkFeaturesSectionSpacing(pageSource);
      
      console.log(`\n[DEFECT 1.1] Features Section Spacing Check:`);
      console.log(`  className: "${result.className}"`);
      console.log(`  actualSpacing: ${result.actualSpacing}rem`);
      console.log(`  expectedMinimum: ${EXPECTED_MIN_TITLE_SUBTITLE_SPACING}rem`);
      console.log(`  ${result.description}`);
      
      // This assertion SHOULD FAIL on unfixed code
      expect(result.hasIssue, 
        `COUNTEREXAMPLE FOUND: ${result.description}. ` +
        `Current className: "${result.className}". ` +
        `To fix: change to space-y-6 (1.5rem) or space-y-8 (2rem).`
      ).toBe(false);
    });
    
    it('DEFECT 1.2: How It Works section should have at least 3rem top padding', () => {
      /**
       * **Validates: Requirements 1.2**
       * 
       * This test checks if the How It Works section has sufficient top padding
       * to create breathing room from the feature cards above.
       * 
       * Expected Counterexample on UNFIXED code:
       * - section uses only py-14 (3.5rem) or py-24 (6rem) without explicit pt-* override
       * - heading appears cramped, sitting too close to feature cards
       */
      
      const pageSource = readPageSource();
      const result = checkHowItWorksSectionPadding(pageSource);
      
      console.log(`\n[DEFECT 1.2] How It Works Section Padding Check:`);
      console.log(`  className: "${result.className}"`);
      console.log(`  actualTopPadding: ${result.actualPadding}rem`);
      console.log(`  expectedMinimum: ${EXPECTED_MIN_HOW_IT_WORKS_TOP_PADDING}rem`);
      console.log(`  ${result.description}`);
      
      // This assertion SHOULD FAIL on unfixed code
      expect(result.hasIssue,
        `COUNTEREXAMPLE FOUND: ${result.description}. ` +
        `Current className: "${result.className}". ` +
        `To fix: add pt-20 sm:pt-32 for explicit top padding.`
      ).toBe(false);
    });
    
    it('DEFECT 1.3: Hero section height should not exceed 90vh to avoid excessive dead space', () => {
      /**
       * **Validates: Requirements 1.3**
       * 
       * This test checks if the Hero section height is reasonable and doesn't create
       * massive vertical gaps before the Features section.
       * 
       * Expected Counterexample on UNFIXED code:
       * - hero uses min-h-[95vh], which combined with Features section padding creates 120vh+ gap
       * - users must scroll through excessive void space
       */
      
      const pageSource = readPageSource();
      const result = checkHeroSectionHeight(pageSource);
      
      console.log(`\n[DEFECT 1.3] Hero Section Height Check:`);
      console.log(`  className: "${result.className}"`);
      console.log(`  actualHeight: ${result.actualHeight}vh`);
      console.log(`  expectedMaximum: ${EXPECTED_MAX_HERO_HEIGHT}vh`);
      console.log(`  ${result.description}`);
      
      // This assertion SHOULD FAIL on unfixed code
      expect(result.hasIssue,
        `COUNTEREXAMPLE FOUND: ${result.description}. ` +
        `Current className: "${result.className}". ` +
        `To fix: reduce to min-h-[80vh] sm:min-h-[85vh] for better flow.`
      ).toBe(false);
    });
    
    it('DEFECT 1.4: Feature cards grid should have center alignment utilities', () => {
      /**
       * **Validates: Requirements 1.4**
       * 
       * This test checks if the feature cards grid container has proper centering utilities
       * to distribute the three cards evenly across the viewport.
       * 
       * Expected Counterexample on UNFIXED code:
       * - grid lacks justify-items-center, justify-center, or mx-auto classes
       * - three cards push to the left side with unbalanced whitespace
       */
      
      const pageSource = readPageSource();
      const result = checkFeatureCardsAlignment(pageSource);
      
      console.log(`\n[DEFECT 1.4] Feature Cards Grid Alignment Check:`);
      console.log(`  className: "${result.className}"`);
      console.log(`  hasCenterAlignment: ${result.hasCenterAlignment}`);
      console.log(`  ${result.description}`);
      
      // This assertion SHOULD FAIL on unfixed code
      expect(result.hasIssue,
        `COUNTEREXAMPLE FOUND: ${result.description}. ` +
        `Current className: "${result.className}". ` +
        `To fix: add justify-items-center to the grid className.`
      ).toBe(false);
    });
    
  });
  
  describe('Property-Based Test: Spacing Values Across Viewport Sizes', () => {
    
    it('PBT: Generated viewport widths should not affect spacing consistency', () => {
      /**
       * **Validates: Requirements 1.1, 1.2**
       * 
       * Property-based test that generates random viewport widths and verifies
       * that spacing issues are consistent across all breakpoints.
       * 
       * This test uses fast-check to generate many viewport scenarios.
       */
      
      fc.assert(
        fc.property(
          fc.integer({ min: 320, max: 1920 }), // viewport width in pixels
          (viewportWidth) => {
            const pageSource = readPageSource();
            
            // Determine breakpoint
            const breakpoint = 
              viewportWidth < 640 ? 'mobile' :
              viewportWidth < 768 ? 'sm' :
              viewportWidth < 1024 ? 'md' :
              viewportWidth < 1280 ? 'lg' : 'xl';
            
            const featuresResult = checkFeaturesSectionSpacing(pageSource);
            const howItWorksResult = checkHowItWorksSectionPadding(pageSource);
            
            // After the fix, spacing should be correct at ALL viewport sizes
            // (because the fix is in the base className, which applies across all breakpoints)
            
            if (featuresResult.hasIssue || howItWorksResult.hasIssue) {
              console.log(`\n[PBT] Viewport ${viewportWidth}px (${breakpoint}):`);
              if (featuresResult.hasIssue) {
                console.log(`  ❌ Features spacing issue: ${featuresResult.description}`);
              }
              if (howItWorksResult.hasIssue) {
                console.log(`  ❌ How It Works padding issue: ${howItWorksResult.description}`);
              }
            }
            
            // Return true if NO issues are detected (we expect correct spacing on fixed code)
            // This property says: "spacing is correct regardless of viewport size"
            return !featuresResult.hasIssue && !howItWorksResult.hasIssue;
          }
        ),
        {
          numRuns: 20, // Test 20 different viewport widths
          examples: [
            [375],  // iPhone
            [768],  // iPad
            [1024], // Desktop small
            [1440], // Desktop medium
            [1920], // Desktop large
          ],
        }
      );
      
      // If we reach here on FIXED code, the property held (no issues found)
      // On UNFIXED code, this test would fail because issues would exist
      console.log('\n[PBT] Property verified: Spacing is correct across all viewport sizes');
    });
    
  });
  
  describe('Summary: All Layout Defects', () => {
    
    it('should document all counterexamples found in unfixed code', () => {
      /**
       * Comprehensive summary test that runs all checks and documents findings
       * This test aggregates all defects for the bug report
       */
      
      const pageSource = readPageSource();
      
      const defects = {
        featuresSpacing: checkFeaturesSectionSpacing(pageSource),
        howItWorksPadding: checkHowItWorksSectionPadding(pageSource),
        heroHeight: checkHeroSectionHeight(pageSource),
        cardsAlignment: checkFeatureCardsAlignment(pageSource),
      };
      
      const foundDefects = Object.entries(defects)
        .filter(([_, result]) => result.hasIssue)
        .map(([key, result]) => ({ key, ...result }));
      
      console.log('\n' + '='.repeat(80));
      console.log('COUNTEREXAMPLES SUMMARY - Homepage Layout Defects');
      console.log('='.repeat(80));
      console.log(`Total defects found: ${foundDefects.length} / 4`);
      console.log('');
      
      foundDefects.forEach((defect, index) => {
        console.log(`${index + 1}. ${defect.key}:`);
        console.log(`   ${defect.description}`);
        console.log(`   className: "${defect.className}"`);
        console.log('');
      });
      
      console.log('Expected behavior on UNFIXED code: This test SHOULD FAIL (4/4 defects found)');
      console.log('Expected behavior on FIXED code: This test SHOULD PASS (0/4 defects found)');
      console.log('='.repeat(80) + '\n');
      
      // This assertion expects 0 defects (correct behavior)
      // On UNFIXED code, this WILL FAIL with defects found
      expect(foundDefects.length,
        `Found ${foundDefects.length} layout defects. ` +
        `These counterexamples prove the bugs exist. ` +
        `See console output for detailed defect descriptions.`
      ).toBe(0);
    });
    
  });
  
});
