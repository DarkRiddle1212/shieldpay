# Design Document: ShieldPay UI Redesign

## Overview

ShieldPay is a Web3 privacy-preserving token distribution dApp. Users (distributors) upload a recipient CSV, encrypt each allocation with FHEVM, deploy a distribution contract, and recipients claim their tokens after signing to decrypt their private allocation amount.

This redesign replaces the presentation layer with a cohesive monochromatic glassmorphism aesthetic: deep-navy background, violet primary, cyan accent, and frosted glass cards. All FHEVM logic, wallet integration, and contract interaction remain unchanged. Only visual components, layout structure, design tokens, and animation are modified.

### Key Design Goals

- Single source of truth for all visual values via CSS custom properties
- Consistent `glass-card` surface treatment across all content panels
- WCAG 2.1 AA accessibility with visible focus rings, ARIA attributes, and touch targets
- Smooth, purposeful Framer Motion animations respecting `prefers-reduced-motion`
- Fully responsive from 375px to 1440px
- Clear typographic hierarchy using Inter from `next/font/google`

---

## Architecture

### Technology Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14 (App Router, `'use client'` for interactive pages) |
| Styling | Tailwind CSS v4 + CSS custom properties in `globals.css` |
| Animation | Framer Motion v11 |
| Wallet / Web3 | RainbowKit + wagmi v2 |
| Encryption | `@zama-fhe/react-sdk` (`useEncrypt`) |
| Fonts | Inter via `next/font/google` |
| Icons | `lucide-react` |
| CSV parsing | `papaparse` |
| Type safety | TypeScript |


### High-Level Architecture

```
Next.js App Router
├── app/
│   ├── layout.tsx           ← Providers, global font, metadata
│   ├── globals.css          ← Design tokens (CSS custom properties)
│   ├── page.tsx             ← Landing page (Hero, Features, How It Works, Footer)
│   ├── create/
│   │   └── page.tsx         ← Wizard shell (Navbar + CampaignCreator)
│   └── dashboard/
│       └── page.tsx         ← Dashboard shell (Navbar + CampaignDashboard)
├── components/
│   ├── Navbar.tsx           ← Sticky glass nav, hamburger drawer, RainbowKit button
│   ├── CampaignCreator.tsx  ← 5-step wizard (Details → CSV → Review → Encrypt → Deploy)
│   ├── CampaignDashboard.tsx← Distribution list, skeleton, empty states
│   ├── DistributionCard.tsx ← Expandable card with claim flow
│   ├── EncryptedAmountReveal.tsx ← Cipher-text → real amount animation
│   ├── StepIndicator.tsx    ← Wizard progress tracker
│   └── ui/                  ← Shadcn/ui primitives (Button, Input, Badge, etc.)
├── hooks/
│   ├── useContracts.ts      ← wagmi contract hooks (factory, distribution, test token)
│   └── useMediaQuery.ts     ← Viewport breakpoint hook
└── lib/
    ├── utils.ts             ← formatAddress, cn, formatAmount
    └── contracts/
        └── types.ts         ← CsvRow, BulkAllocation, Campaign types
```

### Page Routing and Layout Hierarchy

```
RootLayout (Providers)
  └── Navbar (sticky, z-50, rendered on all pages)
      ├── /          → LandingPage (no back button)
      ├── /create    → CreatePage  (back button to /)
      └── /dashboard → DashboardPage (back button to /)
```

All three pages render the `Navbar` at the top. The `Navbar` itself detects the current route via `usePathname()` to conditionally show the back button.


---

## Components and Interfaces

### Component Tree

```
LandingPage
  Navbar
  HeroSection
    AnimatedBackground (radial blob divs)
    FHEVMBadge (pill)
    Headline (gradient text)
    SubHeadline
    CTAButtons (Create, View distributions)
    TrustBadges (≥3 icon+text rows)
  FeatureCardsSection
    SectionHeading
    FeatureCard × 3 (icon, title, description)
  HowItWorksSection
    SectionHeading
    StepCard × 3 + ConnectorLines
  Footer
    LogoColumn
    LinkColumns × 2
    TechBadges
    CopyrightRow

CreatePage
  Navbar
  PageHeader (FHEVM badge, title, subtitle)
  CampaignCreator
    StepIndicator (5 steps)
    AnimatePresence (step content)
      DetailsStep
      CSVUploadStep
      ReviewStep
      EncryptStep
      DeployStep

DashboardPage
  Navbar
  DashboardHeader (title, count badge, create button, wallet address)
  CampaignDashboard
    [loading]  → SkeletonCards × 3
    [no wallet] → EmptyState (connect wallet variant)
    [no items]  → EmptyState (create first distribution variant)
    [items]     → DistributionCard × N
                    DistributionDetails (expanded, AnimatePresence)
                      ClaimFlow | CreatorActions
                        EncryptedAmountReveal
```

### Component Interfaces

```typescript
// Navbar
interface NavbarProps {}
// Uses: usePathname, useAccount, ConnectButton

// StepIndicator
interface StepIndicatorProps {
  steps: Array<{ id: string; label: string }>;
  currentStep: number; // 0-indexed
}

// DistributionCard
interface DistributionCardProps {
  distributionAddress: `0x${string}`;
  isSelected: boolean;
  onSelect: (address: string | null) => void;
  index: number; // for stagger delay
}

// EncryptedAmountReveal
interface EncryptedAmountRevealProps {
  amount: string;
  symbol?: string;
  isRevealing: boolean;
  onRevealComplete?: () => void;
}

// EmptyState
interface EmptyStateProps {
  variant: 'no-wallet' | 'no-distributions';
}
```


---

## Data Models

### Design Token Catalogue (`globals.css`)

All values are defined as CSS custom properties on `:root`. No raw hex or RGB literals appear in component files.

#### Color Tokens

```css
:root {
  /* Brand */
  --background:         hsl(224, 71%, 4%);
  --foreground:         hsl(213, 31%, 91%);
  --primary:            hsl(262, 83%, 58%);  /* violet */
  --primary-foreground: hsl(0, 0%, 100%);
  --secondary:          hsl(200, 98%, 39%);  /* cyan */
  --secondary-foreground: hsl(0, 0%, 100%);
  --success:            hsl(142, 76%, 36%);
  --success-foreground: hsl(0, 0%, 100%);
  --destructive:        hsl(0, 84%, 60%);
  --destructive-foreground: hsl(0, 0%, 100%);
  --muted:              hsl(217, 33%, 17%);
  --muted-foreground:   hsl(215, 20%, 65%);
  --border:             hsl(217, 33%, 17%);
  --input:              hsl(217, 33%, 17%);
  --ring:               hsl(262, 83%, 58%);
  --card:               hsl(224, 71%, 4%);
  --card-foreground:    hsl(213, 31%, 91%);
  --accent:             hsl(200, 98%, 39%);
  --accent-foreground:  hsl(0, 0%, 100%);
}
```

#### Typography Tokens

```css
:root {
  /* 8 text size steps */
  --text-xs:   0.75rem;   /* 12px */
  --text-sm:   0.875rem;  /* 14px */
  --text-base: 1rem;      /* 16px */
  --text-lg:   1.125rem;  /* 18px */
  --text-xl:   1.25rem;   /* 20px */
  --text-2xl:  1.5rem;    /* 24px */
  --text-3xl:  1.875rem;  /* 30px */
  --text-4xl:  2.25rem;   /* 36px */

  /* 4 font-weight steps */
  --font-normal:   400;
  --font-medium:   500;
  --font-semibold: 600;
  --font-bold:     700;
}
```

#### Spacing, Radius, Shadow Tokens

```css
:root {
  /* 4px-increment spacing scale */
  --space-1: 0.25rem;  /* 4px  */
  --space-2: 0.5rem;   /* 8px  */
  --space-3: 0.75rem;  /* 12px */
  --space-4: 1rem;     /* 16px */
  --space-5: 1.25rem;  /* 20px */
  --space-6: 1.5rem;   /* 24px */
  --space-8: 2rem;     /* 32px */
  --space-10: 2.5rem;  /* 40px */
  --space-12: 3rem;    /* 48px */
  --space-16: 4rem;    /* 64px */
  --space-20: 5rem;    /* 80px */
  --space-24: 6rem;    /* 96px */

  /* Border radius */
  --radius-sm:   6px;
  --radius-md:   12px;
  --radius-lg:   16px;
  --radius-xl:   24px;
  --radius-full: 9999px;

  /* Animation durations */
  --duration-fast: 150ms;
  --duration-base: 200ms;
  --duration-slow: 300ms;

  /* Shadow tokens */
  --shadow-glass:        0 8px 32px rgba(0, 0, 0, 0.4);
  --shadow-glow-primary: 0 0 24px hsla(262, 83%, 58%, 0.35);
}
```


#### Glass Card Utility

```css
.glass-card {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: var(--shadow-glass);
  transition: border-color var(--duration-base) ease-out;
}
.glass-card:hover {
  border-color: rgba(255, 255, 255, 0.10);
}
```

The `glass-card` class is applied to: all wizard step content panels, distribution cards, review table wrapper, claim flow panel, and hero overlay elements. It is **not** applied to Navbar or Footer (those use `bg-background/75 backdrop-blur-xl`).

### Semantic Color Usage Rules

| Token | Exclusive Usage |
|-------|----------------|
| `--primary` (violet) | Primary CTA buttons, active step indicators, focus rings, wordmark gradient, `EncryptedAmountReveal` animation, primary badges |
| `--secondary` (cyan) | Secondary badges, active/live status, connector hover, "Active" distribution badge |
| `--success` (green) | "Claimable" badge, "Already claimed" state, checkmark icons, trust badges |
| `--destructive` (red) | Error messages, validation errors, failed transaction states |
| `--muted-foreground` | Descriptions, sub-labels, placeholder text, metadata, non-primary icons |

### Application State Model

#### Wizard State (in `CampaignCreator`)

```typescript
type WizardStep = 'details' | 'upload' | 'review' | 'encrypt' | 'deploy';

interface WizardState {
  step: WizardStep;
  campaignName: string;
  tokenAddress: string;
  allocations: CsvRow[];
  encryptedAllocations: BulkAllocation[];
  encryptProgress: number;        // 0–100
  encryptingIndex: number;        // current record being encrypted
  error: string | null;
  deployHash: `0x${string}` | null;
  deployedAddress: `0x${string}` | null;
}
```

#### Distribution Card State

```typescript
interface CardState {
  isExpanded: boolean;
  copied: boolean;          // copy icon → checkmark for 2000ms
  isDecrypting: boolean;
  decryptedAmount: string | null;
  isRevealing: boolean;     // triggers EncryptedAmountReveal
}
```


---

## Key Data Flows

### 1. Wallet Connect Flow

```
User clicks ConnectButton (RainbowKit)
  → RainbowKit modal opens
  → User selects wallet provider
  → wagmi handles connection
  → useAccount() → { address, isConnected }
  → Navbar: shows network badge + connected address
  → Dashboard: switches from "connect wallet" empty state to distribution list
  → Review step: enables "Encrypt Allocations" button
```

### 2. CSV Parse and Validate Flow

```
User drops / selects file in CSVUploadStep
  → File type check: not .csv → inline error "Only CSV files are supported"
  → Papa.parse(file, { header: true, skipEmptyLines: true })
  → For each row:
      valid   = /^0x[a-fA-F0-9]{40}$/.test(row.address) && !isNaN(parseFloat(row.amount))
  → All valid   → replace drop zone with success state (filename + count)
  → Some invalid → show error count + expected format example
  → "Review Allocations" button enabled only when validRows.length > 0
```

### 3. FHEVM Encrypt Flow

```
User clicks "Encrypt Allocations" on ReviewStep
  → Wizard transitions to EncryptStep
  → Progress ring starts at 0%
  → For i = 0 to allocations.length - 1:
      amount = BigInt(Math.floor(parseFloat(row.amount) * 1e18))
      result = await encrypt.mutateAsync({
        values: [{ value: amount, type: 'euint64' }],
        contractAddress: tokenAddress,
        userAddress,
      })
      encryptedAllocations.push({ recipient, encryptedAmount: result.handles[0] })
      setEncryptProgress(((i + 1) / total) * 100)
      setText(`Encrypting allocation ${i + 1} of ${total}`)
  → All done → show checkmark animation (600ms)
  → Auto-advance to DeployStep after 600ms
  → On error → show error state with Retry + Start Over
```

### 4. Deploy Flow

```
User clicks "Deploy distribution" on DeployStep
  → Button → spinner + "Waiting for wallet…" (disabled)
  → factory.createDistribution(tokenAddress, campaignName) called
  → Wallet prompt shown by wagmi
  → On user confirmation → tx submitted
  → Button → spinner + "Deploying…" + tx hash link to explorer
  → On confirmation (factory.isConfirmed) →
      show full-width success state:
        deployed contract address
        "View in Dashboard" → /dashboard
        "Create another" → reset wizard
  → On rejection/error → re-enable "Deploy distribution" button + error message
```

### 5. Claim Flow (Recipient)

```
Recipient opens DistributionCard (finalized = true, isEligible = true, hasClaimed = false)
  → Shows glass-card with EncryptedAmountReveal (isRevealing: false = scrambled cipher text)
  → "Sign to decrypt amount" button (lock icon, primary gradient, min 52px)
  → User clicks → button disabled, spinner + "Waiting for signature…"
  → wallet.signMessage() → user signs
  → Pulsing shield icon + "Decrypting your allocation… (1–3 seconds)"
  → FHEVM Gateway returns decrypted amount
  → EncryptedAmountReveal: isRevealing: true → cipher chars settle left-to-right
  → onRevealComplete fires → "Claim tokens" button appears
  → User clicks "Claim tokens" → distribution.claim() called
  → On confirmation → success panel (amount + checkmark + "Done")
  → "Done" → card collapses
```


---

## Animation / Motion Strategy

### Motion Budget

Only three properties are animated to maintain 60fps on mid-range devices:
- `opacity` — all entrance/exit transitions
- `transform` (translate, scale) — slide-up/down, hover lift, cipher scramble
- `height` / `max-height` — card expand/collapse

No `width`, `background`, `border`, or layout properties are animated.

### Framer Motion Patterns

#### Entrance Animations

All sections use `initial → animate` with `whileInView` for scroll-triggered cards:

```typescript
// Standard entrance (used on dashboard header, wizard steps)
const fadeSlideUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, ease: 'easeOut' }
};

// Staggered children (feature cards, distribution cards)
const staggerContainer = {
  animate: { transition: { staggerChildren: 0.08 } }
};

const staggerItem = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, ease: 'easeOut' }
};
```

#### Wizard Step Transitions

Steps slide out left and slide in from right using `AnimatePresence` with `mode="wait"`:

```typescript
const stepExit = { opacity: 0, x: -20, transition: { duration: 0.15, ease: 'easeIn' } };
const stepEnter = { initial: { opacity: 0, x: 20 }, animate: { opacity: 1, x: 0 }, transition: { duration: 0.2, ease: 'easeOut' } };
```

#### Distribution Card Expand/Collapse

```typescript
// Framer Motion AnimatePresence with height animation
<AnimatePresence>
  {isExpanded && (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    />
  )}
</AnimatePresence>
```

#### Background Blob Animation

Two radial gradient divs drift slowly using CSS `@keyframes`:

```css
@keyframes blob-drift-a {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33%       { transform: translate(30px, -20px) scale(1.05); }
  66%       { transform: translate(-20px, 15px) scale(0.97); }
}
/* Duration: 20s for blob A, 24s for blob B */
@media (prefers-reduced-motion: reduce) {
  .blob { animation: none; }
}
```

#### `prefers-reduced-motion` Handling

The global rule in `globals.css` collapses all transitions/animations to near-zero. Framer Motion's `useReducedMotion()` hook is additionally used inside `EncryptedAmountReveal` to skip the cipher scramble and show the amount instantly with a 150ms opacity fade.

### Step Indicator Animation

When a step transitions to completed, the circle fill and connector line animate over 300ms:

```typescript
// StepIndicator completion fill
transition={{ duration: 0.3, ease: 'easeOut' }}
```

### Encryption Progress Ring

The circular SVG progress ring uses `strokeDashoffset` animation driven by the `encryptProgress` state value (0–100):

```typescript
const circumference = 2 * Math.PI * 45; // radius = 45
const offset = circumference - (progress / 100) * circumference;
// Animate with motion.circle strokeDashoffset={offset}
```


---

## Accessibility Strategy (WCAG 2.1 AA)

### Focus Management

- Global `*:focus-visible` ring: `outline: 2px solid var(--ring); outline-offset: 2px;`
- Skip link: `<a href="#main-content" className="sr-only focus:not-sr-only focus:absolute ...">Skip to main content</a>` as first DOM child in `layout.tsx`
- Wizard step transitions call `focus()` on the first interactive element of each new step after animation completes

### ARIA Attributes

| Element | ARIA Pattern |
|---------|-------------|
| Step Indicator | `<ol>` wrapper, `<li>` per step, `aria-current="step"` on active step |
| Icon-only buttons | `aria-label` (e.g., "Copy contract address", "Back to home", "Remove CSV") |
| Form validation errors | `role="alert"` on error container; `aria-describedby` linking input to error id |
| Encrypted Amount | `<div aria-live="polite" aria-atomic="true">` announces final amount when `onRevealComplete` fires |
| Hamburger menu button | `aria-expanded`, `aria-controls` pointing to drawer id |
| Loading states | `aria-busy="true"` on the container, `aria-label` on spinners |

### Form Labels

Every `<input>` and `<textarea>` has a visible `<label>` with `htmlFor`/`id` pairing. Placeholder text is supplemental only.

### Touch Targets

All interactive elements have `min-h-[44px]` and padding ensuring at least 44×44px clickable area. Icon-only buttons (copy, back) use `size="icon"` variant which is 44×44px by default.

### Color Contrast

| Pair | Ratio | WCAG |
|------|-------|------|
| `--foreground` on `--background` | ~14:1 | AAA |
| `--muted-foreground` on `--background` | ~5.2:1 | AA |
| White on `--primary` | ~5.1:1 | AA |
| White on `--secondary` | ~4.6:1 | AA |
| White on `--success` | ~4.7:1 | AA |

The gradient text treatment (`from-primary to-secondary bg-clip-text`) is used exclusively for decorative wordmark and hero headline — not for body text that carries meaning.

---

## Responsive Layout Strategy

### Breakpoints (Tailwind default, aligned with Requirement 20)

| Breakpoint | Width | Trigger |
|------------|-------|---------|
| Mobile | < 640px (`sm`) | Full-width buttons, stacked CTA, collapsed step labels |
| Tablet | 640px–767px | Transitional layout |
| Mobile nav | ≤ 767px (`< md`) | Hamburger menu |
| Tablet+ | 768px+ (`md`) | Inline nav links, side-by-side CTA, horizontal connectors |
| Desktop | 1024px+ (`lg`) | 3-column feature grid, max-width containers |
| Wide | 1440px | Container max-width cap at 1280px |

### Page-by-Page Responsive Rules

**Landing Page — Hero:** `text-4xl md:text-6xl lg:text-7xl` headline; `flex-col sm:flex-row` CTA buttons (full-width on `< sm`).

**Feature Cards:** `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`.

**How It Works:** `grid-cols-1 md:grid-cols-3`; connector lines hidden on mobile (`hidden md:block`); vertical connector visible on mobile.

**Navbar:** `hidden md:flex` for links; hamburger `md:hidden`; drawer slides down via `AnimatePresence`.

**Wizard:** `max-w-2xl mx-auto`; all buttons `w-full sm:w-auto` except primary actions which are always full-width.

**Step Indicator:** On `< sm`: show only active label + "Step N of 5" counter; other labels hidden via `hidden sm:block`.

**Distribution Card stats row:** `grid-cols-3 sm:grid-cols-2 xs:grid-cols-1` (3 → 2 below 480px → 1 below 360px).

**Dashboard header:** `flex-col sm:flex-row` title + create button row.


---

## Component Design Details

### Navbar

```
[← Back (ghost)] [Shield + "ShieldPay" gradient] [Create] [Dashboard] | [Network badge] [ConnectButton]
```

- Sticky `top-0 z-50`, `backdrop-filter: blur(20px)`, `bg-background/75`
- Logo uses `bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent`
- Back button shown on `/create` and `/dashboard` via `usePathname()`; `aria-label="Back to home"`
- Network badge: `<span className="px-2 py-0.5 rounded-full bg-secondary/10 text-secondary text-xs font-mono">` populated from `useNetwork()`
- Unconnected state: `ConnectButton` wrapper adds `ring-2 ring-primary ring-offset-2` when `!isConnected`
- Hamburger: `aria-expanded`, controls `#mobile-drawer`; drawer animates with `AnimatePresence` `y: -100% → y: 0`

### Landing Page

**Hero:** Min `80vh`, centered content `max-w-3xl`. The FHEVM pill sits above `h1`. Background: two absolutely positioned `div`s with `radial-gradient` and CSS keyframe drift. Both blobs have `will-change: transform` and `animation-play-state: paused` under `prefers-reduced-motion`.

**Feature Cards:** Each card is `whileHover={{ y: -8 }}` with `250ms ease-out`. Icon containers use `bg-primary/15` + `text-primary` (no bright gradients per Req 4.3). Section animates `whileInView={{ once: true }}` with `staggerChildren: 0.1`.

**How It Works:** Step numbers rendered as `<span className="text-5xl font-bold text-primary">`. Horizontal connectors: `<div className="hidden md:block absolute top-1/2 right-0 w-8 h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />`. Mobile vertical connector: `<div className="md:hidden mx-auto w-0.5 h-8 bg-primary/30" />`.

**Footer:** `border-t border-border/40 bg-background/60 backdrop-blur-xl`. Three columns on desktop via `grid-cols-1 md:grid-cols-3`; stacked + centered on mobile. Tech badges: `<span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border/40 text-xs text-muted-foreground">`.

### Creation Wizard (CampaignCreator)

The outer shell renders the `StepIndicator` above an `AnimatePresence` block. Only the active step component is mounted, reducing DOM complexity.

**StepIndicator:** `<ol>` with five `<li>` items. Each renders:
- Completed: filled `--primary` circle with `CheckCircle2` icon
- Active: filled `--primary` circle with step number + `box-shadow: 0 0 12px hsla(262,83%,58%,0.4)` glow + `aria-current="step"`
- Upcoming: outlined circle, `text-muted-foreground`, step number

Connector lines between items: `<div className="flex-1 h-0.5 mx-2 transition-colors duration-300" style={{ background: stepCompleted ? 'var(--primary)' : 'var(--border)' }} />`

**DetailsStep:** Distribution name input + token address input with "Use test token" inline button. Token info confirmation text (`text-muted-foreground text-sm`). Inline validation error for malformed address with `role="alert"` and `aria-describedby`. "Continue" button disabled until both fields valid.

**CSVUploadStep:** Drop zone with `onDragOver`/`onDrop` handlers. Drag active state: `border-primary bg-primary/5`. Success state replaces drop zone with filename + count + "Remove" link. Error states: file type error + row validation error (count + format example). Sample CSV download via `URL.createObjectURL(new Blob([sampleData]))`. "Review Allocations" disabled until valid CSV loaded.

**ReviewStep:** Scrollable `<table>` max `10` visible rows; sticky `<thead>`; `text-right font-mono` amounts with `toLocaleString()`; address truncated to `0x1234…5678` with inline copy button. Summary bar above table: recipient count + total sum. FHEVM info callout. "Encrypt Allocations" button disabled when no wallet (label changes) or no recipients.

**EncryptStep:** SVG circular progress ring (`r=45`, `stroke-dasharray` derived from circumference). Center shows `Math.round(encryptProgress)%`. Below ring: "Encrypting allocation N of M". Explanation text. No Back/Cancel during in-progress state. On complete: checkmark appears, auto-advance after 600ms. On error: error panel + Retry + Start over.

**DeployStep:** Summary glass-card listing name, token (truncated), recipient count, total. "Deploy distribution" button: primary gradient, `min-h-[52px]`. Button states: pending → spinner + "Waiting for wallet…"; submitted → spinner + "Deploying…" + tx hash link; confirmed → full-width success panel with contract address + "View in Dashboard" + "Create another"; failed → error + re-enable button. "Start over" text button at bottom always present.


### Dashboard Page

**Header row:** `flex items-center justify-between flex-wrap gap-4`. Left: `h1` + count badge (`bg-muted text-foreground text-sm font-mono px-2 py-0.5 rounded-full`). Right: "Create distribution" primary gradient button. Below heading: wallet address badge when connected.

**Skeleton:** Three skeleton cards via `Array.from({ length: 3 })`. Each mirrors real card shape: `Skeleton className="h-5 w-1/3"` (title), `Skeleton className="h-4 w-2/3"` (subtitle), two `Skeleton className="h-6 w-16"` (badges). `animate-pulse` via Tailwind.

**Empty States:**
- No wallet: `Shield` icon 64px, "Connect your wallet", sub-text, `ConnectButton` as CTA
- No distributions: `Shield` icon, "No distributions yet", sub-text, "Create your first distribution" primary button (shown only when connected)

Both empty states use `motion.div` with `initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}`.

**DistributionCard:** Left border `border-l-4 border-primary` when expanded. Status badge top-right. Three-column stats. Copy button: on click, icon swaps to `Check` for 2000ms via `setTimeout`, no toast. Stagger: `delay: index * 0.08`.

### Claim Flow (inside CampaignDetails)

Rendered inside `DistributionCard` when expanded. Branch logic:

```
isEligible === null/undefined → loading (no "not eligible" shown)
isEligible === false → "Not eligible" (muted, no actions)
hasClaimed === true → "Already claimed" (success color, checkmark)
!finalized → "Claiming not yet enabled" (clock icon, estimated readiness)
finalized && eligible && !claimed → full claim flow
```

The claim flow glass-card shows `EncryptedAmountReveal` with `isRevealing={false}` initially. After successful signature + Gateway decryption, `isRevealing` flips to `true`. After `onRevealComplete`, the "Claim tokens" button fades in.


---

## Error Handling

### Validation Errors (Client-side)

| Field | Trigger | Message | Behavior |
|-------|---------|---------|----------|
| Token address | Non-empty + not `^0x[a-fA-F0-9]{40}$` | "Invalid Ethereum address" | `role="alert"`, `aria-describedby`, "Continue" disabled |
| CSV file type | File not `.csv` | "Only CSV files are supported" | Inline below drop zone, previous valid state preserved |
| CSV row format | Row fails address or amount check | "N rows have invalid format. Expected: address, amount" | Count + example shown |
| Empty distribution name | Submit attempt | "Distribution name is required" | Inline validation, button stays disabled |

### Transaction Errors

| Scenario | Display | Recovery |
|----------|---------|----------|
| Wallet rejected | Error message below button | Button re-enabled, user can retry |
| Network error / tx reverted | `--destructive` alert with error message | "Try again" button re-enables primary action |
| Encryption failure | EncryptStep error state: message + "Retry" button + "Start over" link | Retry re-runs encryption from failed index; Start over resets wizard |
| Gateway timeout | Claim flow: "Decryption is taking longer than expected" + "Try again" | Button re-enabled |

### Loading States

Every async action replaces button icon with a 20×20px inline spinner (`border-2 border-current border-t-transparent rounded-full animate-spin`). The button is disabled while loading. This pattern applies to: encrypt, deploy, claim, sign to decrypt.

---

## File and Folder Structure

```
packages/nextjs/
├── app/
│   ├── layout.tsx              ← Root layout, skip link, Providers, Inter font
│   ├── globals.css             ← All design tokens, glass-card, gradient-mesh,
│   │                             blob drift keyframes, reduced-motion global rule
│   ├── page.tsx                ← Landing page (Hero, Features, HowItWorks, Footer)
│   ├── create/
│   │   └── page.tsx            ← Create page shell + Navbar + CampaignCreator
│   ├── dashboard/
│   │   └── page.tsx            ← Dashboard page shell + Navbar + CampaignDashboard
│   └── providers.tsx           ← RainbowKit + wagmi + QueryClient providers
│
├── components/
│   ├── Navbar.tsx              ← Sticky glass nav, hamburger drawer, network badge
│   ├── CampaignCreator.tsx     ← 5-step wizard orchestration
│   ├── StepIndicator.tsx       ← <ol> progress tracker, ARIA, animated fills
│   ├── DetailsStep.tsx         ← Step 1: name + token address + validation
│   ├── CSVUploadStep.tsx       ← Step 2: drop zone + parse + error states
│   ├── ReviewStep.tsx          ← Step 3: table + summary + FHEVM callout
│   ├── EncryptStep.tsx         ← Step 4: circular ring + progress text
│   ├── DeployStep.tsx          ← Step 5: summary card + deploy button states
│   ├── CampaignDashboard.tsx   ← Distribution list orchestration
│   ├── DistributionCard.tsx    ← Expandable card with copy, status badge
│   ├── CampaignDetails.tsx     ← Expanded panel: claim flow + creator actions
│   ├── ClaimFlow.tsx           ← Recipient decrypt → reveal → claim sequence
│   ├── EncryptedAmountReveal.tsx ← Cipher scramble → digit settle animation
│   ├── EmptyState.tsx          ← Reusable empty state (no-wallet | no-distributions)
│   ├── SkeletonCard.tsx        ← Single skeleton card shape
│   └── ui/
│       ├── button.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── badge.tsx
│       ├── card.tsx
│       ├── skeleton.tsx
│       ├── alert.tsx
│       ├── progress.tsx
│       └── dialog.tsx
│
├── hooks/
│   ├── useContracts.ts         ← useShieldPayFactory, useShieldPayDistribution, useShieldPayTestToken
│   └── useMediaQuery.ts        ← Breakpoint hook for hamburger toggle
│
└── lib/
    ├── utils.ts                ← cn(), formatAddress(), formatAmount(), downloadCSV()
    └── contracts/
        └── types.ts            ← CsvRow, BulkAllocation, Campaign
```


---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

This feature involves UI components backed by pure computation functions (address validation, CSV row validation, step state computation, display row capping, summary stats, status badge logic, amount formatting). These pure functions are well-suited for property-based testing. Infrastructure wiring, visual layout, and animation states are covered by example-based tests.

### Property 1: Step State Computation

*For any* pair of (stepIndex, activeStep) where both are valid indices in the range [0, 4], the `getStepState` function SHALL return exactly one of: `'completed'`, `'active'`, or `'upcoming'`, and SHALL return `'completed'` if and only if `stepIndex < activeStep`, `'active'` if and only if `stepIndex === activeStep`, and `'upcoming'` if and only if `stepIndex > activeStep`.

**Validates: Requirements 7.2**

### Property 2: Ethereum Address Validation

*For any* string `s`, the `isValidEthereumAddress(s)` function SHALL return `true` if and only if `s` matches the pattern `^0x[a-fA-F0-9]{40}$`. For any string that does not match this pattern (wrong prefix, wrong length, non-hex characters, empty string), the function SHALL return `false`.

**Validates: Requirements 8.4**

### Property 3: CSV Row Validation

*For any* CSV row object `{ address: string, amount: string }`, the `isValidCsvRow(row)` function SHALL return `true` if and only if `isValidEthereumAddress(row.address) === true` AND `!isNaN(parseFloat(row.amount)) === true`. For any row failing either condition (invalid address, non-numeric amount, missing field), the function SHALL return `false`.

**Validates: Requirements 9.4, 9.5**

### Property 4: Display Row Cap Invariant

*For any* allocation list of length N, the number of rows rendered in the ReviewStep table SHALL equal `Math.min(N, 10)`. When `N > 10`, a footer note SHALL be shown and its text SHALL include the number `N - 10`.

**Validates: Requirements 10.2**

### Property 5: Summary Stats Calculation

*For any* non-empty allocation list where every `amount` field is a valid numeric string, `computeSummaryStats(allocations)` SHALL return `{ count: allocations.length, total: sum }` where `sum` equals the exact arithmetic sum of `parseFloat(row.amount)` for every row. Adding any allocation to the list SHALL increase `total` by exactly that allocation's amount and increase `count` by exactly 1.

**Validates: Requirements 10.3**

### Property 6: Status Badge Computation

*For any* distribution with `(finalized: boolean, recipientCount: bigint)`, the `getDistributionStatus(finalized, recipientCount)` function SHALL return:
- `'claimable'` if and only if `finalized === true`
- `'active'` if and only if `finalized === false` AND `recipientCount > 0n`
- `'draft'` if and only if `finalized === false` AND `recipientCount === 0n`

These three cases are mutually exclusive and exhaustive.

**Validates: Requirements 16.2**

### Property 7: Amount Formatting — Non-Digit Characters

*For any* numeric string `s` (including integers, decimals, large numbers), `formatAmount(s)` SHALL produce a string where every non-digit character is either a comma `','` or a period `'.'`. No other special characters (currency symbols, spaces, letters) SHALL appear in the formatted output.

**Validates: Requirements 18.4**

---

## Testing Strategy

### Dual Approach

**Unit tests (example-based):** Specific scenarios, UI rendering checks, edge cases, and integration state machine transitions.

**Property-based tests:** The seven pure computation functions above, each validated with ≥ 100 generated inputs using a property-based testing library.

### Property-Based Testing

**Library:** [fast-check](https://github.com/dubzzz/fast-check) (TypeScript, integrates with Vitest)

```bash
npm install --save-dev fast-check
```

Each property test targets a single pure function extracted from the component. The functions to extract and test independently:

```typescript
// lib/utils.ts (already exists, extend)
export function isValidEthereumAddress(s: string): boolean
export function isValidCsvRow(row: { address: string; amount: string }): boolean
export function computeSummaryStats(rows: CsvRow[]): { count: number; total: number }
export function formatAmount(amount: string): string

// components/StepIndicator.tsx (extract pure fn)
export function getStepState(stepIndex: number, activeStep: number): 'completed' | 'active' | 'upcoming'

// components/DistributionCard.tsx (extract pure fn)
export function getDistributionStatus(finalized: boolean, recipientCount: bigint): 'claimable' | 'active' | 'draft'
```

Configuration: minimum 100 runs per property. Tag format: `// Feature: shieldpay-ui-redesign, Property N: <property-text>`

### Unit Tests (Example-Based)

Focus areas:
- Navbar back button renders only on `/create` and `/dashboard`
- Hamburger drawer toggles on mobile viewport
- Wizard "Continue" button disabled/enabled states
- CSV drop zone drag-active state
- Distribution card copy-to-clipboard icon swap (2000ms)
- Empty state variants (no-wallet vs no-distributions)
- Skeleton card structure matches DistributionCard shape
- Claim flow state machine branches (not-eligible, already-claimed, not-finalized, full-flow)

### Integration Tests

- WCAG contrast check for the six primary color pairs listed in the accessibility section
- Touch target size verification for all interactive elements (minimum 44×44px)
- No horizontal overflow at the six target viewport widths (375, 390, 414, 768, 1024, 1440px)

### No PBT Required For

- Animation durations (configuration values)
- CSS custom property existence (snapshot/lint)
- Glass card visual treatment (visual regression)
- Framer Motion animation parameters (configuration)

