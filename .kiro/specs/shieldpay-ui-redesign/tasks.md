# Implementation Plan: ShieldPay UI Redesign

## Overview

This plan implements the ShieldPay UI redesign: replacing the presentation layer with a cohesive monochromatic glassmorphism aesthetic. It covers design tokens, layout components, wizard steps, dashboard, landing page, animations, accessibility, and property-based tests. All FHEVM logic, wallet integration, and contract interactions remain unchanged.

## Tasks

- [x] 1. Design Token System — globals.css
  - Define all color tokens on `:root`: `--background`, `--foreground`, `--primary`, `--secondary`, `--success`, `--destructive`, `--muted`, `--muted-foreground`, `--border`, `--input`, `--ring`, `--card`, `--card-foreground`, `--accent`, `--accent-foreground`
  - Define 8 text-size steps: `--text-xs` through `--text-4xl`
  - Define 4 font-weight steps: `--font-normal` through `--font-bold`
  - Define spacing scale (4px increments): `--space-1` through `--space-24`
  - Define border-radius tokens: `--radius-sm` (6px), `--radius-md` (12px), `--radius-lg` (16px), `--radius-xl` (24px), `--radius-full` (9999px)
  - Define animation duration tokens: `--duration-fast` (150ms), `--duration-base` (200ms), `--duration-slow` (300ms)
  - Define shadow tokens: `--shadow-glass` and `--shadow-glow-primary`
  - Add `.glass-card` utility class with `backdrop-filter: blur(20px)`, `background: rgba(255,255,255,0.03)`, `border: 1px solid rgba(255,255,255,0.06)`, `box-shadow: var(--shadow-glass)`, hover border transition over `var(--duration-base)`
  - Add blob drift `@keyframes` (`blob-drift-a` 20s, `blob-drift-b` 24s)
  - Add global `@media (prefers-reduced-motion: reduce)` rule collapsing all transitions/animations
  - Add global `*:focus-visible` ring: `outline: 2px solid var(--ring); outline-offset: 2px`
  - Set `font-family: var(--font-inter)`, `color: var(--foreground)`, `background: var(--background)` on body
  - **Validates:** Requirements 1, 19.2, 21.1, 22.2–22.3

- [x] 2. Root Layout and Provider Setup — app/layout.tsx
  - Load Inter via `next/font/google`, expose as CSS variable `--font-inter`
  - Add skip link `<a href="#main-content">Skip to main content</a>` as first DOM child, visually hidden until focused
  - Set `<html lang="en">`
  - Set page `metadata` title and description
  - Wrap children with `<main id="main-content">`
  - Keep `<Providers>` wrapper unchanged
  - **Validates:** Requirements 19.7, 23.1
  - **Depends on:** 1

- [x] 3. Contract Types — lib/contracts/types.ts
  - Define `CsvRow`: `{ address: string; amount: string }`
  - Define `BulkAllocation`: `{ recipient: \`0x${string}\`; encryptedAmount: \`0x${string}\` }`
  - Define `Campaign`: `{ name: string; tokenAddress: \`0x${string}\`; allocations: CsvRow[]; distributionAddress?: \`0x${string}\` }`
  - Define `WizardStep` union type: `'details' | 'upload' | 'review' | 'encrypt' | 'deploy'`
  - Define `WizardState` interface per design doc Data Models section
  - Define `DistributionStatus`: `'claimable' | 'active' | 'draft'`
  - **Validates:** Design doc — Data Models section

- [x] 4. Pure Utility Functions — lib/utils.ts
  - Add `isValidEthereumAddress(s: string): boolean` — true iff matches `^0x[a-fA-F0-9]{40}$`
  - Add `isValidCsvRow(row: { address: string; amount: string }): boolean` — address valid AND amount parseable as float
  - Add `computeSummaryStats(rows: CsvRow[]): { count: number; total: number }` — count and exact sum
  - Add `formatAmount(amount: string): string` — thousand separators; only `','` and `'.'` as non-digit chars
  - Add `downloadCSV(filename: string, content: string): void` — client-side blob download helper
  - Keep existing `cn()` and `formatAddress()` helpers
  - **Validates:** Requirements 8.4, 9.4–9.5, 10.2–10.3, 18.4 (via Properties 2–5, 7)
  - **Depends on:** 3

- [x] 5. useMediaQuery Hook — hooks/useMediaQuery.ts
  - Implement `useMediaQuery(query: string): boolean` subscribing to `window.matchMedia`
  - SSR-safe: return `false` on server
  - Clean up listener on unmount
  - **Validates:** Requirements 2.7, 20.5

- [x] 6. useContracts Hook — hooks/useContracts.ts
  - Implement `useShieldPayFactory()` — wagmi hooks for `createDistribution`, `getDistributions`
  - Implement `useShieldPayDistribution(address)` — hooks for `claim`, `finalize`, `owner`, `finalized`, `recipients`, `recipientCount`
  - Implement `useShieldPayTestToken()` — token address, name, symbol
  - Use ABIs from `packages/foundry/artifacts/`
  - Type return values using types from `lib/contracts/types.ts`
  - **Validates:** Design doc — Architecture / hooks/useContracts.ts
  - **Depends on:** 3

- [x] 7. shadcn/ui Primitives — components/ui/
  - Verify or create: `button.tsx`, `input.tsx`, `label.tsx`, `badge.tsx`, `card.tsx`, `skeleton.tsx`, `alert.tsx`, `progress.tsx`, `dialog.tsx`
  - All components reference CSS custom property tokens from `globals.css`
  - `button.tsx` variants: default (primary gradient), ghost, outline, icon (44×44px); loading prop with inline spinner (20px, `border-t-transparent`, `animate-spin`)
  - Ensure all interactive elements meet 44×44px minimum touch target
  - **Validates:** Requirements 1.3, 19.9, 21.7
  - **Depends on:** 1

- [x] 8. StepIndicator Component
  - Export pure function `getStepState(stepIndex: number, activeStep: number): 'completed' | 'active' | 'upcoming'`
  - Render `<ol>` with `<li>` per step; `aria-current="step"` on active step
  - Completed state: filled `--primary` circle + `CheckCircle2` icon
  - Active state: filled `--primary` circle + step number + `box-shadow: 0 0 12px hsla(262,83%,58%,0.4)` glow
  - Upcoming state: outlined circle + step number + `text-muted-foreground`
  - Connector lines between items fill with `--primary` on completion; `transition-colors duration-300`
  - On `< 640px`: show only active step label + "Step N of 5"; hide other labels via `hidden sm:block`
  - Non-interactive (no click handlers on steps)
  - **Validates:** Requirements 7.1–7.6, 19.5
  - **Depends on:** 1, 7

- [x] 9. DetailsStep Component
  - Distribution Name `<input>` with visible `<label>`, placeholder `"Q4 2024 Contributor Rewards"`, min-height 44px
  - Token Contract Address `<input>` with visible `<label>`, `font-mono`, "Use test token" inline button auto-filling test token address
  - Token info confirmation text (`text-muted-foreground text-sm`) when address is valid and token is loaded
  - Inline validation error `"Invalid Ethereum address"` with `role="alert"` and `aria-describedby` when non-empty and invalid
  - "Continue" button disabled when name empty OR address non-empty but invalid
  - Entrance animation: 200ms `fadeIn + slideUp` on mount
  - **Validates:** Requirements 8.1–8.6
  - **Depends on:** 1, 4, 6, 7

- [x] 10. CSVUploadStep Component
  - Drop zone with dashed border, upload icon, primary label, format hint secondary label
  - Drag-active state: `border-primary bg-primary/5` via `onDragOver`/`onDrop` handlers
  - Success state: replaces drop zone with filename, recipient count, "Remove" link
  - File type error: `"Only CSV files are supported"` inline, without clearing valid previous state
  - Row validation error: invalid count + expected format example using `isValidCsvRow`
  - `papaparse` for parsing; validate all rows
  - "Download sample CSV" via `downloadCSV()` helper
  - "Back" and "Review Allocations" buttons; "Review Allocations" disabled until valid CSV loaded
  - All interactive elements min 44×44px
  - **Validates:** Requirements 9.1–9.7
  - **Depends on:** 1, 4, 7

- [x] 11. ReviewStep Component
  - Scrollable `<table>` max 10 visible rows, sticky `<thead>`
  - Address column: truncated via `formatAddress()`, `font-mono`, inline copy icon button (`aria-label="Copy address"`)
  - Amount column: right-aligned, `toLocaleString()` formatted, `font-mono`
  - Footer row `"N more recipients not shown"` when list > 10, with exact count
  - Summary stats bar above table: recipient count + sum + token symbol via `computeSummaryStats()`
  - FHEVM info callout about encryption
  - "Encrypt Allocations" button: disabled with label `"Connect wallet first"` when no wallet; `"No recipients to encrypt"` when list empty; enabled otherwise
  - **Validates:** Requirements 10.1–10.5
  - **Depends on:** 1, 4, 7

- [x] 12. EncryptStep Component
  - SVG circular progress ring: `r=45`, `stroke-dasharray` computed from circumference, `motion.circle` animating `strokeDashoffset`
  - Percentage counter in center: `Math.round(encryptProgress)%`
  - Status text below ring: `"Encrypting allocation N of M"`
  - Explanation text about FHEVM encryption
  - Error state: failure message + "Retry" button + "Start over" link
  - On 100%: checkmark animation, auto-advance to DeployStep after 600ms
  - No "Cancel" or "Back" button while encryption is in-progress
  - **Validates:** Requirements 11.1–11.6
  - **Depends on:** 1, 3, 7

- [x] 13. DeployStep Component
  - Summary `glass-card`: distribution name, token address (truncated), recipient count, total allocation
  - "Deploy distribution" primary gradient button, `min-h-[52px]`
  - Pending state: spinner + `"Waiting for wallet…"`, button disabled
  - Submitted state: spinner + `"Deploying…"` + tx hash link to block explorer
  - Confirmed state: full-width success panel with contract address, "View in Dashboard" → `/dashboard`, "Create another" resetting wizard
  - Failed state: error message + re-enabled "Deploy distribution" button
  - "Start over" text button always visible
  - **Validates:** Requirements 12.1–12.7
  - **Depends on:** 1, 3, 6, 7

- [x] 14. CampaignCreator Wizard Shell — Refactor
  - Import and render `StepIndicator` with 5-step array
  - Use `AnimatePresence mode="wait"` wrapping active step; exit: `opacity:0, x:-20, 150ms ease-in`; enter: `x:20→0, opacity:0→1, 200ms ease-out`
  - Manage `WizardState` and pass props down to all 5 step components
  - Focus first interactive element of each new step after animation completes
  - Outer container: `max-w-2xl mx-auto` with `glass-card`
  - **Validates:** Requirements 7, 11, 12, 21.5
  - **Depends on:** 8, 9, 10, 11, 12, 13

- [x] 15. EncryptedAmountReveal Component — Rewrite
  - `isRevealing: false` → cycle cipher chars (₿₮₽€) every 100ms per digit
  - `isRevealing: true` → settle digits left-to-right, 120ms stagger per digit, 150ms per digit transition
  - Amount: `font-mono font-semibold`, `text-4xl md:text-5xl` (≥40px desktop, ≥32px mobile)
  - Non-digit chars (`,` `.`) rendered as static `text-muted-foreground/50`, not animated
  - Token symbol: `text-xl text-muted-foreground` span, fades in after reveal completes
  - `aria-live="polite" aria-atomic="true"` wrapper announces final amount on `onRevealComplete`
  - `prefers-reduced-motion`: skip scramble, show amount with 150ms opacity fade
  - Call `onRevealComplete` 150ms after last digit settles
  - **Validates:** Requirements 18.1–18.7, 19.10
  - **Depends on:** 1

- [x] 16. EmptyState Component
  - `variant: 'no-wallet'`: Shield icon 64px, heading `"Connect your wallet"`, sub-text, `ConnectButton` CTA
  - `variant: 'no-distributions'`: Shield icon 64px, heading `"No distributions yet"`, sub-text, "Create your first distribution" primary button → `/create` (only when wallet connected)
  - Both variants: `motion.div` with `initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ duration:0.4 }}`
  - **Validates:** Requirements 14.1–14.4
  - **Depends on:** 1, 7

- [x] 17. SkeletonCard Component
  - Mirror `DistributionCard` shape: `Skeleton h-5 w-1/3` (title), `Skeleton h-4 w-2/3` (subtitle), two `Skeleton h-6 w-16` (badges)
  - `animate-pulse` via Tailwind
  - Wrapped in `glass-card` container matching card dimensions
  - **Validates:** Requirements 15.1–15.3
  - **Depends on:** 1, 7

- [x] 18. ClaimFlow Component
  - Branch: `isEligible === null/undefined` → loading; `isEligible === false` → "Not eligible" (muted, no actions, only shown when confirmed loaded); `hasClaimed === true` → "Already claimed" (success color, checkmark); `!finalized` → "Claiming not yet enabled" (clock icon); full claim flow otherwise
  - Full claim flow `glass-card`: label "Your allocation", `EncryptedAmountReveal isRevealing={false}`, "Sign to decrypt amount" button (primary gradient, 52px min, lock icon), disclaimer text
  - Signature pending: button disabled, spinner + `"Waiting for signature…"`
  - Gateway processing: pulsing shield icon + `"Decrypting your allocation… (1–3 seconds)"`
  - Decrypted: flip `EncryptedAmountReveal isRevealing → true`; on `onRevealComplete` fade in "Claim tokens" button (primary gradient, 52px)
  - Claim confirmed: success panel (amount + checkmark + "Done" button collapsing card)
  - Gateway timeout: `"Decryption is taking longer than expected"` + "Try again"
  - **Validates:** Requirements 17.1–17.10
  - **Depends on:** 1, 7, 15

- [x] 19. DistributionCard Component
  - Export pure function `getDistributionStatus(finalized: boolean, recipientCount: bigint): 'claimable' | 'active' | 'draft'`
  - `glass-card` with `border-l-4 border-primary` when expanded
  - Title: distribution name semibold; truncated contract address `font-mono` + copy button (`aria-label="Copy contract address"`)
  - Status badge top-right: "Claimable" (`--success`), "Active" (`--secondary/20` bg), "Draft" (outline)
  - Three-column stats row: Recipients, Token (truncated), Status; 3→2 cols at ≤480px, 3→1 col at ≤360px
  - Copy button: icon swaps to `Check` for 2000ms via `setTimeout`, no toast
  - `AnimatePresence` expand/collapse: `height: 0→auto, opacity:0→1, 250ms ease-out`
  - Entrance: `fadeIn + slideUp` 300ms, staggered by `index * 0.08s` delay
  - **Validates:** Requirements 16.1–16.7
  - **Depends on:** 1, 3, 4, 7, 18

- [x] 20. CampaignDetails Component
  - Expanded panel inside `DistributionCard`
  - Creator branch (wallet === distribution owner): show contract address, finalize button if not finalized, recipient count, total
  - Recipient branch: render `ClaimFlow` with correct props
  - Determine creator vs recipient via `useAccount().address === distribution.owner`
  - **Validates:** Design doc — Dashboard Page / CampaignDetails section
  - **Depends on:** 6, 18

- [x] 21. CampaignDashboard — Refactor
  - Loading: render `SkeletonCard` × 3 while `distributionsLoading === true`
  - No wallet: `EmptyState variant="no-wallet"`
  - Wallet + no distributions: `EmptyState variant="no-distributions"`
  - Distributions present: `DistributionCard` × N with `isSelected`/`onSelect` state management
  - 200ms `fadeIn` transition replacing skeletons with real cards
  - Dashboard header: `h1 "Your distributions"` bold ≥28px; sub-heading `text-muted-foreground`; count badge `bg-muted font-mono`; "Create distribution" primary button; wallet address badge when connected
  - Header entrance: `motion.div` 300ms `fadeIn + slideDown`
  - **Validates:** Requirements 13.1–13.5, 14, 15, 16
  - **Depends on:** 16, 17, 19, 20

- [x] 22. Navbar Component
  - Sticky `top-0 z-50`, `bg-background/75 backdrop-blur-xl`, `border-b border-border/40`
  - ShieldPay wordmark: Shield icon + `"ShieldPay"` with `bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent`
  - "Create" and "Dashboard" nav links `hidden md:flex`
  - RainbowKit `ConnectButton` with min 44×44px touch target; `ring-2 ring-primary ring-offset-2` when not connected
  - Network badge: `bg-secondary/10 text-secondary text-xs font-mono rounded-full` when connected
  - Back ghost button (`aria-label="Back to home"`) shown on `/create` and `/dashboard` via `usePathname()`
  - Hamburger `md:hidden` with `aria-expanded`, `aria-controls="mobile-drawer"`, `AnimatePresence` slide-down drawer
  - **Validates:** Requirements 2.1–2.9
  - **Depends on:** 1, 5, 7

- [x] 23. Landing Page — app/page.tsx
  - HeroSection: min 80vh, `max-w-3xl` centered; two radial gradient blob divs with keyframe drift (`will-change: transform`, paused on reduced-motion); "Powered by FHEVM" pill badge; `h1` gradient text `text-4xl md:text-6xl lg:text-7xl tracking-tight`; sub-headline `text-muted-foreground`; CTA buttons "Create distribution" (primary, 52px) and "View distributions" (ghost, 52px) in `flex-col sm:flex-row`; ≥3 TrustBadges
  - FeatureCardsSection: section heading ≥32px; 3 `glass-card` cards in `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`; `whileHover={{ y:-8 }}` 250ms ease-out; `whileInView once:true` stagger 100ms; icon container `bg-primary/15 text-primary`
  - HowItWorksSection: section heading ≥32px; 3 step cards `grid-cols-1 md:grid-cols-3`; large step numbers `text-5xl font-bold text-primary`; horizontal connectors `hidden md:block`; vertical connectors `md:hidden`; `whileInView` stagger 200ms
  - Footer: `border-t border-border/40 bg-background/60 backdrop-blur-xl`; `grid-cols-1 md:grid-cols-3`; logotype, 2 link groups, copyright, "Built for Zama Developer Program Season 3", tech badges
  - **Validates:** Requirements 3.1–3.9, 4.1–4.7, 5.1–5.6, 6.1–6.6
  - **Depends on:** 1, 7, 22

- [x] 24. Create and Dashboard Page Shells
  - Update `app/create/page.tsx`: `'use client'`, render `<Navbar />`, page header with FHEVM badge, title, subtitle, render `<CampaignCreator />` inside `<main id="main-content">`
  - Update `app/dashboard/page.tsx`: `'use client'`, render `<Navbar />`, render `<CampaignDashboard />` inside `<main id="main-content">`
  - **Validates:** Requirements 2.1, 8, 13
  - **Depends on:** 14, 21, 22

- [x] 25. Property-Based Tests
  - Install `fast-check` as dev dependency in `packages/nextjs`
  - Create `__tests__/utils.pbt.test.ts`
  - Property 1: `getStepState` for all valid (stepIndex, activeStep) in [0,4]² returns exactly one of the three states per spec logic — tag `// Feature: shieldpay-ui-redesign, Property 1`
  - Property 2: `isValidEthereumAddress` returns true iff input matches `^0x[a-fA-F0-9]{40}$` — tag `// Feature: shieldpay-ui-redesign, Property 2`
  - Property 3: `isValidCsvRow` returns true iff address valid AND amount is parseable float — tag `// Feature: shieldpay-ui-redesign, Property 3`
  - Property 4: display row cap — rendered rows === `Math.min(N, 10)`; footer shown iff N > 10 with exact count — tag `// Feature: shieldpay-ui-redesign, Property 4`
  - Property 5: `computeSummaryStats` — count === N, total === exact arithmetic sum — tag `// Feature: shieldpay-ui-redesign, Property 5`
  - Property 6: `getDistributionStatus` — mutually exclusive three-way result per `(finalized, recipientCount)` — tag `// Feature: shieldpay-ui-redesign, Property 6`
  - Property 7: `formatAmount` — only `','` and `'.'` appear as non-digit characters in output — tag `// Feature: shieldpay-ui-redesign, Property 7`
  - Each property runs ≥ 100 generated inputs via `fc.assert(fc.property(...))`
  - **Validates:** Design doc — Correctness Properties 1–7
  - **Depends on:** 4, 8, 19

- [x] 26. Responsive Layout Verification
  - Audit all new components for no horizontal overflow at 375, 390, 414, 768, 1024, 1440px viewport widths
  - Verify hero headline uses `text-4xl md:text-6xl lg:text-7xl` scaling
  - Verify wizard buttons are `w-full` on ≤640px
  - Verify `DistributionCard` stats row collapses: 3 cols → 2 cols at ≤480px → 1 col at ≤360px
  - Verify Navbar hamburger triggers at <768px
  - Verify feature cards: 1→2 at 768px→3 at 1024px
  - Add any missing Tailwind responsive classes
  - **Validates:** Requirement 20
  - **Depends on:** 19, 21, 22, 23, 24

- [x] 27. Accessibility Audit and Fixes
  - Confirm `aria-label` on all icon-only buttons: copy, back, hamburger, remove CSV, spinners
  - Confirm `htmlFor`/`id` pairing on all form inputs in `DetailsStep` and `CSVUploadStep`
  - Confirm `<ol>` + `aria-current="step"` in `StepIndicator`
  - Confirm `role="alert"` + `aria-describedby` on all validation error messages
  - Confirm `aria-live="polite" aria-atomic="true"` in `EncryptedAmountReveal`
  - Confirm `aria-expanded` + `aria-controls` on hamburger button
  - Confirm `aria-busy="true"` on async-loading containers
  - Confirm skip link is first focusable DOM element
  - Confirm all interactive elements have `min-h-[44px]` and adequate padding
  - **Validates:** Requirement 19.1–19.10
  - **Depends on:** 8, 9, 10, 15, 22, 25

## Task Dependency Graph

```json
{
  "waves": [
    {
      "wave": 1,
      "tasks": ["1", "3", "5"],
      "description": "Foundational: design tokens, type system, media query hook — no dependencies"
    },
    {
      "wave": 2,
      "tasks": ["2", "4", "6", "7"],
      "description": "Layout, utility functions, contract hooks, UI primitives — depend on wave 1"
    },
    {
      "wave": 3,
      "tasks": ["8", "15", "16", "17"],
      "description": "Shared leaf components — StepIndicator, EncryptedAmountReveal, EmptyState, SkeletonCard"
    },
    {
      "wave": 4,
      "tasks": ["9", "10", "11", "12", "13", "22"],
      "description": "Wizard step components and Navbar — depend on tokens, utils, primitives"
    },
    {
      "wave": 5,
      "tasks": ["18", "14"],
      "description": "ClaimFlow and CampaignCreator wizard shell — depend on step components"
    },
    {
      "wave": 6,
      "tasks": ["19", "20"],
      "description": "DistributionCard and CampaignDetails — depend on ClaimFlow"
    },
    {
      "wave": 7,
      "tasks": ["21", "23"],
      "description": "CampaignDashboard and Landing page — depend on all cards and Navbar"
    },
    {
      "wave": 8,
      "tasks": ["24"],
      "description": "Create and Dashboard page shells — depend on wizard and dashboard"
    },
    {
      "wave": 9,
      "tasks": ["25", "26", "27"],
      "description": "Property-based tests, responsive audit, and accessibility audit"
    }
  ]
}
```

## Notes

- All FHEVM encryption logic, wagmi hooks, and RainbowKit wallet integration remain functionally unchanged. Only the presentation layer is modified.
- The `.glass-card` class defined in Task 1 is the primary surface treatment — apply it to all wizard step panels, distribution cards, and hero overlay elements, but NOT to Navbar or Footer.
- Tasks 1–7 are foundational and should be completed first; tasks 8–20 can proceed in parallel once their dependencies are met.
- Task 25 (PBT) requires the pure functions from Tasks 4, 8, and 19 to be extractable and importable independently of their React components.
- For color usage, follow the semantic rules strictly: `--primary` for CTAs and active states, `--secondary` for live/active badges, `--success` for claimed/claimable states, `--destructive` for errors only.
