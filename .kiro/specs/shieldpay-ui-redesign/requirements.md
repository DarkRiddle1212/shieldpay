# Requirements Document

## Introduction

ShieldPay is a Web3 privacy-preserving token distribution dApp built with Next.js 14, Tailwind CSS v4, Framer Motion, RainbowKit, and wagmi. It uses FHEVM (Fully Homomorphic Encryption Virtual Machine) technology to keep individual token allocations encrypted on-chain — only the intended recipient can decrypt and see their own amount.

The current UI is functional but lacks visual polish, consistent design language, clear information hierarchy, and the trust signals that a privacy/security-focused product demands. This redesign elevates every surface — landing page, creation wizard, dashboard, navigation, states, and micro-interactions — into a cohesive, professional, and accessible interface that communicates ShieldPay's core value proposition at a glance.

All core functionality (FHEVM encryption flow, CSV parsing, multi-step wizard, wallet connection, claim flow) is preserved unchanged. Only the presentation layer is replaced.

---

## Glossary

- **ShieldPay_App**: The complete Next.js frontend application
- **Landing_Page**: The root route (`/`) containing hero, features, how-it-works, and footer sections
- **Create_Page**: The `/create` route housing the multi-step distribution creation wizard
- **Dashboard_Page**: The `/dashboard` route listing all distributions created by the connected wallet
- **Navbar**: The persistent top navigation bar rendered on every page
- **Hero_Section**: The primary above-the-fold section on the Landing_Page
- **Feature_Cards**: The grid of three cards describing ShieldPay's core capabilities
- **How_It_Works**: The three-step explainer section on the Landing_Page
- **Footer**: The bottom section of the Landing_Page containing attribution and links
- **Creation_Wizard**: The multi-step form inside `CampaignCreator.tsx` (steps: Details → Upload CSV → Review → Encrypt → Deploy)
- **Step_Indicator**: The visual progress tracker at the top of the Creation_Wizard showing current step out of total
- **Distribution_Card**: An expandable card on the Dashboard_Page representing a single deployed distribution
- **Claim_Flow**: The recipient-facing interaction sequence: decrypt allocation → view amount → claim tokens
- **Encrypted_Reveal**: The `EncryptedAmountReveal` cipher-text-to-number animation triggered when a recipient decrypts their allocation
- **Empty_State**: A placeholder view rendered when no data is available (e.g., no distributions yet)
- **Loading_State**: A placeholder view rendered while async data is being fetched
- **Design_Token**: A named CSS custom property defining a single visual value (color, spacing, radius, shadow)
- **Glass_Card**: The frosted-glass surface treatment applied to content containers
- **Trust_Badge**: An inline indicator (icon + label) that communicates a security or verification property
- **WCAG**: Web Content Accessibility Guidelines — the standard for accessible digital content
- **Reduced_Motion**: A user OS preference (`prefers-reduced-motion: reduce`) that disables non-essential animations
- **Touch_Target**: An interactive element's tappable area, required to be at least 44×44px

---

## Requirements

### Requirement 1: Design Token System

**User Story:** As a developer, I want a single source of truth for all visual values, so that the entire UI is visually consistent and easy to update.

#### Acceptance Criteria

1. THE ShieldPay_App SHALL define all colors, spacing, border-radius, shadow, and typography values exclusively through CSS custom properties in `globals.css`.
2. THE ShieldPay_App SHALL use a deep-navy dark background (`hsl(224, 71%, 4%)`), a violet primary (`hsl(262, 83%, 58%)`), and a cyan accent (`hsl(200, 98%, 39%)`) as the three foundational brand colors.
3. WHILE the Design_Token system in `globals.css` is fully established, THE ShieldPay_App SHALL NOT use raw hex or RGB color literals in any component file; all color references SHALL use the defined CSS custom properties or Tailwind semantic aliases. WHERE a token has not yet been defined, raw color literals are permitted as a temporary measure until the token is added.
4. THE ShieldPay_App SHALL define exactly eight text-size steps (xs/sm/base/lg/xl/2xl/3xl/4xl) as Design_Tokens and four font-weight steps (normal/medium/semibold/bold); no additional text sizes outside these eight steps SHALL be introduced for any element, including hero headings and fine print.
5. THE ShieldPay_App SHALL define border-radius tokens at four scales (sm: 6px, md: 12px, lg: 16px, xl: 24px, full: 9999px) and apply them consistently across all components.
6. THE ShieldPay_App SHALL define a spacing scale using 4px increments (4/8/12/16/20/24/32/40/48/64/80/96px) and apply it to all margins, paddings, and gaps.
7. THE ShieldPay_App SHALL define a `--shadow-glass` Design_Token used consistently on all Glass_Card surfaces and a `--shadow-glow-primary` Design_Token for primary CTA hover states.

---

### Requirement 2: Navigation Bar

**User Story:** As a user, I want a clear, polished navigation bar on every page, so that I can always orient myself and reach any section quickly.

#### Acceptance Criteria

1. THE Navbar SHALL be present on every page of the ShieldPay_App and SHALL be sticky (fixed to the top of the viewport while scrolling).
2. THE Navbar SHALL display the ShieldPay wordmark (Shield icon + "ShieldPay" logotype) on the left with a gradient text treatment from `--primary` to `--secondary`.
3. THE Navbar SHALL include navigation links for "Create" (`/create`) and "Dashboard" (`/dashboard`) as text links visible on screens ≥ 768px wide.
4. THE Navbar SHALL display the RainbowKit `ConnectButton` on the right side with a minimum Touch_Target of 44×44px.
5. WHEN a user is on a page other than the Landing_Page, THE Navbar SHALL display an "← Back" ghost button as the leftmost element linking to the Landing_Page.
6. THE Navbar SHALL apply a `backdrop-filter: blur(20px)` and `background: rgba(background-color, 0.75)` to create a frosted glass appearance.
7. WHEN the viewport is narrower than 768px, THE Navbar SHALL collapse both the "Create" and "Dashboard" links together into a hamburger menu that opens a full-width slide-down drawer; when the hamburger menu is active, both links SHALL be hidden from the main bar and only shown inside the drawer. The mobile layout trigger is the viewport CSS width crossing the 768px breakpoint.
8. THE Navbar SHALL display the current connected network name (e.g., "Sepolia") as a small pill badge next to the wallet address when a wallet is connected.
9. IF the user has no wallet connected, THE Navbar SHALL highlight the `ConnectButton` with the primary gradient to draw attention.

---

### Requirement 3: Landing Page — Hero Section

**User Story:** As a first-time visitor, I want the hero section to immediately communicate what ShieldPay does and why it matters, so that I understand the product within 5 seconds.

#### Acceptance Criteria

1. THE Hero_Section SHALL be the first visible content below the Navbar and SHALL occupy at minimum 80vh on desktop viewports.
2. THE Hero_Section SHALL display a primary headline of no more than eight words in bold, large type (≥ 56px on desktop, ≥ 36px on mobile) that communicates the core value proposition.
3. THE Hero_Section SHALL display a sub-headline of one to two sentences (16px–18px, `text-muted-foreground`) that explains the FHEVM encryption mechanism in plain language.
4. THE Hero_Section SHALL contain a primary CTA button ("Create distribution") linking to `/create` with a gradient background from `--primary` to `--secondary` and a minimum height of 52px.
5. THE Hero_Section SHALL contain a secondary CTA button ("View distributions") linking to `/dashboard` with a ghost/outline style and a minimum height of 52px.
6. THE Hero_Section SHALL display at least three Trust_Badges (e.g., "End-to-end encrypted", "Non-custodial", "Open source") rendered as icon + text inline below the CTA buttons.
7. THE Hero_Section SHALL contain an animated background with at least two radial gradient blobs that animate with a slow drift (16–24s cycle, `prefers-reduced-motion` halts animation).
8. WHEN the viewport is narrower than 640px, THE Hero_Section SHALL stack both CTA buttons vertically and each SHALL span full width.
9. THE Hero_Section SHALL include an "Powered by FHEVM" pill badge above the headline using a subtle border and `--primary/10` background.

---

### Requirement 4: Landing Page — Feature Cards Section

**User Story:** As a visitor, I want to see a well-structured features grid that shows ShieldPay's three key capabilities, so that I can quickly evaluate whether the product fits my need.

#### Acceptance Criteria

1. THE Feature_Cards section SHALL contain exactly three cards arranged in a responsive grid: one column on mobile, three columns on screens ≥ 1024px.
2. EACH Feature_Cards card SHALL display an icon inside a rounded container, a short card title (≤ 8 words), and a description (≤ 30 words).
3. EACH Feature_Cards card icon container SHALL use a monochromatic tinted variant of the card's theme color (e.g., `--primary/15` background with `--primary` icon color) rather than a bright gradient, to avoid color clashing with the dark background.
4. THE Feature_Cards section SHALL have a section heading ("Built for private payments" or equivalent) centered above the grid at ≥ 32px font size.
5. WHEN a Feature_Cards card is hovered on pointer devices, THE Feature_Cards card SHALL translate upward by 8px and increase box-shadow intensity over 250ms `ease-out`.
6. THE Feature_Cards section SHALL animate into view using `whileInView` with `viewport={{ once: true }}` and a staggered entrance delay of 100ms per card.
7. IF `prefers-reduced-motion` is active, THEN THE Feature_Cards section SHALL skip all entrance and hover animations and render cards in their final visible state immediately.

---

### Requirement 5: Landing Page — How It Works Section

**User Story:** As a visitor, I want a clear step-by-step explainer showing how ShieldPay works end-to-end, so that I understand what to expect before creating a distribution.

#### Acceptance Criteria

1. THE How_It_Works section SHALL display exactly three steps, each with a prominent step number (1, 2, 3) rendered as a large numeral or numbered circle using `--primary` color.
2. EACH step in The How_It_Works section SHALL have a step title (≤ 6 words) and a description (≤ 35 words) explaining that step.
3. THE How_It_Works section SHALL visually connect consecutive steps with a horizontal connector line (on desktop ≥ 768px) or a vertical connector line (on mobile) between step number circles.
4. THE How_It_Works section SHALL have a section heading centered above the steps at ≥ 32px font size.
5. WHEN each step card enters the viewport, THE How_It_Works section SHALL animate each step with a staggered `fadeIn + slideUp` entrance at 200ms intervals.
6. IF `prefers-reduced-motion` is active, THEN THE How_It_Works section SHALL render all steps in their final visible state without animation.

---

### Requirement 6: Landing Page — Footer

**User Story:** As a user, I want a complete and informative footer, so that I can find attribution, links, and project context at the bottom of the page.

#### Acceptance Criteria

1. THE Footer SHALL display the ShieldPay logotype (Shield icon + "ShieldPay" text) on the left column.
2. THE Footer SHALL display at least two link groups on desktop (e.g., "Product" with links to Create and Dashboard; "About" with link to the GitHub repo or Zama Docs).
3. THE Footer SHALL display a copyright line and a "Built for Zama Developer Program Season 3" attribution in `text-muted-foreground`.
4. THE Footer SHALL display a set of technology badges (e.g., "FHEVM Powered", "Sepolia Testnet") as small pill badges.
5. THE Footer SHALL be separated from the page content by a subtle `border-t border-border/40` divider.
6. WHEN the viewport is narrower than 768px, THE Footer SHALL stack all columns vertically and center all content. The mobile layout is determined exclusively by the CSS viewport width crossing the 768px breakpoint.


---

### Requirement 7: Creation Wizard — Step Indicator

**User Story:** As a user creating a distribution, I want a clear visual progress tracker at the top of the wizard, so that I always know which step I'm on and how many remain.

#### Acceptance Criteria

1. THE Step_Indicator SHALL be rendered at the top of the `CampaignCreator` component and SHALL display five steps in order: "Details", "Upload CSV", "Review", "Encrypt", "Deploy".
2. THE Step_Indicator SHALL visually distinguish three states for each step: completed (filled circle + checkmark, `--primary` color), active (filled circle with step number, `--primary` color, subtle glow), and upcoming (outlined circle with step number, `--muted-foreground` color).
3. THE Step_Indicator SHALL render horizontal connector lines between consecutive steps that fill with `--primary` color as steps are completed.
4. WHEN the viewport is narrower than 640px, THE Step_Indicator SHALL show only the active step label and a "Step N of 5" counter, hiding the other step labels to avoid truncation.
5. THE Step_Indicator SHALL be non-interactive (steps are not clickable to jump); navigation is driven only by the wizard's "Next" / "Back" buttons.
6. WHEN a step transitions from active to completed, THE Step_Indicator SHALL animate the circle fill and connector line over 300ms.

---

### Requirement 8: Creation Wizard — Details Step

**User Story:** As a distribution creator, I want a well-structured first step that collects distribution name and token address, so that I can enter the basic information without confusion.

#### Acceptance Criteria

1. THE Creation_Wizard Details step SHALL display a Distribution Name field with a visible label above the input, a descriptive placeholder ("Q4 2024 Contributor Rewards"), and an input minimum height of 44px.
2. THE Creation_Wizard Details step SHALL display a Token Contract Address field with a visible label, a monospace font in the input, and a "Use test token" button alongside it that auto-fills the deployed test token address.
3. WHEN the test token address is loaded and available, THE Creation_Wizard Details step SHALL display the token name and symbol below the address input as confirmation text in `text-muted-foreground`.
4. IF the token address field is non-empty and does not match the pattern `^0x[a-fA-F0-9]{40}$`, THEN THE Creation_Wizard Details step SHALL display an inline error message "Invalid Ethereum address" below the field, associate the error with `aria-describedby`, and disable the "Continue" button until the address is corrected.
5. THE Creation_Wizard Details step SHALL display a "Continue" button that is disabled while either the distribution name is empty or the token address field is non-empty but fails format validation (`^0x[a-fA-F0-9]{40}$`), and enabled only when both fields contain valid non-empty values.
6. THE Creation_Wizard Details step SHALL animate in with a 200ms `fadeIn + slideUp` transition when the wizard first mounts.

---

### Requirement 9: Creation Wizard — CSV Upload Step

**User Story:** As a distribution creator, I want a polished CSV upload experience with clear format guidance, so that I can confidently upload my recipient list without guessing the expected format.

#### Acceptance Criteria

1. THE Creation_Wizard Upload CSV step SHALL display a drop zone with a dashed border, a centered upload icon, a primary label ("Drop your CSV here or click to browse"), and a secondary label ("Format: address, amount — one row per recipient").
2. WHEN a user drags a file over the drop zone, THE Creation_Wizard Upload CSV step SHALL change the drop zone border color to `--primary` and the background to `--primary/5` to indicate readiness.
3. WHEN a CSV file is successfully parsed, THE Creation_Wizard Upload CSV step SHALL replace the drop zone with a success state showing the file name, the count of recipients parsed, and a "Remove" link to clear the upload.
4. IF the uploaded file is not a `.csv`, THEN THE Creation_Wizard Upload CSV step SHALL display an inline error message "Only CSV files are supported" below the drop zone without clearing valid previous state.
5. IF the CSV contains rows with invalid address format or non-numeric amount, THEN THE Creation_Wizard Upload CSV step SHALL display the count of invalid rows and an example of the expected format whenever any rows have errors, not only when all rows are invalid.
6. THE Creation_Wizard Upload CSV step SHALL display a downloadable sample CSV link ("Download sample CSV") that triggers a client-side download of a two-row example file.
7. THE Creation_Wizard Upload CSV step SHALL contain "Back" and "Review Allocations" buttons; the "Review Allocations" button SHALL be disabled while no valid CSV is parsed.

---

### Requirement 10: Creation Wizard — Review Step

**User Story:** As a distribution creator, I want to review my recipient list in a scannable table before encrypting, so that I can catch mistakes before committing to the blockchain.

#### Acceptance Criteria

1. THE Creation_Wizard Review step SHALL display a scrollable table with columns "Address" (truncated monospace, 0x1234…5678 format with copy icon) and "Amount" (right-aligned, formatted with thousand separators).
2. THE Creation_Wizard Review step SHALL show at most 10 rows in the visible area before requiring scroll, and SHALL display a "N more recipients not shown" footer row when the list exceeds 10.
3. THE Creation_Wizard Review step SHALL display a summary stats bar above the table showing: total recipient count and the sum of all allocation amounts with the token symbol.
4. THE Creation_Wizard Review step SHALL contain "Back" and "Encrypt Allocations" buttons with the following disabled conditions: the button is disabled when no wallet is connected (showing label "Connect wallet first"), and also disabled when the recipient list is empty (showing label "No recipients to encrypt"). WHEN a wallet is connected and recipients exist, the button is enabled.
5. THE Creation_Wizard Review step SHALL display a brief info callout explaining that amounts will be encrypted using FHEVM so that only each recipient can see their own allocation.

---

### Requirement 11: Creation Wizard — Encryption Step

**User Story:** As a distribution creator, I want clear, reassuring visual feedback while my allocations are being encrypted, so that I trust the process is working and know how much longer it will take.

#### Acceptance Criteria

1. THE Creation_Wizard Encryption step SHALL display a circular progress ring that fills from 0% to 100% as allocations are encrypted, accompanied by a percentage counter in the center.
2. THE Creation_Wizard Encryption step SHALL display the text "Encrypting allocation N of M" below the progress ring, updating as each record is processed.
3. THE Creation_Wizard Encryption step SHALL display a brief explanation ("Using FHEVM to encrypt each allocation — only the recipient can decrypt their own amount").
4. IF encryption fails for any allocation, THEN THE Creation_Wizard Encryption step SHALL display an error state with the failure message, a "Retry" button, and a "Start over" link.
5. WHEN encryption reaches 100%, THE Creation_Wizard Encryption step SHALL display a brief success checkmark animation before automatically transitioning to the Deploy step after 600ms.
6. THE Creation_Wizard Encryption step SHALL NOT display a "Cancel" or "Back" button while encryption is in progress to prevent partial state corruption.

---

### Requirement 12: Creation Wizard — Deploy Step

**User Story:** As a distribution creator, I want a clear summary and one-click deployment step, so that I can review my final configuration and deploy with confidence.

#### Acceptance Criteria

1. THE Creation_Wizard Deploy step SHALL display a summary card listing: distribution name, token address (truncated), recipient count, and total allocation amount.
2. THE Creation_Wizard Deploy step SHALL display a "Deploy distribution" button with the primary gradient style and a minimum height of 52px.
3. WHEN the deploy transaction is pending wallet confirmation, THE Creation_Wizard Deploy step SHALL replace the "Deploy distribution" button label with a spinner and "Waiting for wallet…" text and SHALL disable the button.
4. WHEN the deploy transaction is submitted to the network, THE Creation_Wizard Deploy step SHALL replace the button label with a spinner and "Deploying…" and show a transaction hash link to the block explorer.
5. WHEN the deploy transaction is confirmed, THE Creation_Wizard Deploy step SHALL display a full-width success state with the deployed contract address, a "View in Dashboard" button linking to `/dashboard`, and a "Create another" button that resets the wizard.
6. IF the deploy transaction fails or is rejected, THEN THE Creation_Wizard Deploy step SHALL display an error message and re-enable the "Deploy distribution" button to allow retry.
7. THE Creation_Wizard Deploy step SHALL display a "Start over" text button that resets all wizard state when clicked.


---

### Requirement 13: Dashboard Page — Layout and Header

**User Story:** As a wallet-connected user, I want a well-structured dashboard header that orients me and shows relevant stats at a glance, so that I can understand my distributions overview without scrolling.

#### Acceptance Criteria

1. THE Dashboard_Page SHALL display a page heading ("Your distributions") in bold at ≥ 28px font size and a sub-heading ("Manage token payments and track claims") in `text-muted-foreground`.
2. THE Dashboard_Page SHALL display a "Create distribution" button in the top-right area of the header row that links to `/create` and uses the primary gradient style with a minimum height of 44px.
3. THE Dashboard_Page SHALL display a pill badge next to the heading showing the total count of distributions as a number.
4. WHEN no wallet is connected, THE Dashboard_Page SHALL keep the page heading ("Your distributions") and sub-heading visible for context, and SHALL display the wallet-disconnected Empty_State below the heading area instead of the distribution list.
5. THE Dashboard_Page header area SHALL display the connected wallet address as a shortened monospace badge (0x1234…5678) alongside the distribution count when a wallet is connected.
5. THE Dashboard_Page heading area SHALL animate in on mount with a 300ms `fadeIn + slideDown` transition.

---

### Requirement 14: Dashboard Page — Empty State

**User Story:** As a new user with no distributions, I want a helpful empty state that explains what to do next, so that the page does not feel broken or confusing.

#### Acceptance Criteria

1. WHEN the connected wallet has no distributions, THE Dashboard_Page SHALL render an Empty_State centered on the page with a large icon (≥ 64px), a heading ("No distributions yet"), and a sub-text explaining that distributions created by this wallet will appear here.
2. THE Dashboard_Page Empty_State (no distributions) SHALL include a prominent "Create your first distribution" button linking to `/create` with the primary gradient style, but only when a wallet is connected. IF no wallet is connected, the button SHALL NOT be shown.
3. WHEN no wallet is connected, THE Dashboard_Page SHALL render a separate variant of the Empty_State with the heading "Connect your wallet", a sub-text explaining the requirement, and the RainbowKit `ConnectButton` as the CTA.
4. THE Dashboard_Page Empty_State SHALL animate in with a 400ms `fadeIn` transition; during this animation, skeleton placeholder shapes matching the empty state's icon and text regions are permitted as an intermediate visual state before the final content appears.

---

### Requirement 15: Dashboard Page — Loading State

**User Story:** As a user, I want visually appropriate skeleton placeholders while my distributions are loading, so that the UI feels responsive and I know content is coming.

#### Acceptance Criteria

1. WHILE distributions data is being fetched (`distributionsLoading === true`), THE Dashboard_Page SHALL display exactly three skeleton placeholder cards.
2. EACH skeleton placeholder card SHALL mirror the shape of a real Distribution_Card with a skeleton title bar (w-1/3), a skeleton description bar (w-2/3), and two skeleton badge shapes.
3. THE Dashboard_Page skeleton placeholders SHALL use the `animate-pulse` animation to communicate loading activity.
4. WHEN data finishes loading, THE Dashboard_Page SHALL replace skeletons with real Distribution_Cards using a `fadeIn` transition over 200ms.

---

### Requirement 16: Dashboard Page — Distribution Card

**User Story:** As a distribution creator, I want each distribution presented as a well-branded card with all key info visible, so that I can quickly scan my distributions and act on the relevant one.

#### Acceptance Criteria

1. THE Distribution_Card SHALL display the distribution name as a card title in semibold weight, the truncated contract address in monospace below it with an inline copy-to-clipboard button.
2. THE Distribution_Card SHALL display a status badge in the top-right corner: "Claimable" (`--success` background) when finalized, "Active" (`--secondary/20` background, `--secondary` text) when deployed with recipients, and "Draft" (outline variant) otherwise.
3. THE Distribution_Card SHALL display a three-column stats row showing: recipient count labeled "Recipients", token address labeled "Token" (truncated), and status label "Status".
4. WHEN a user clicks a Distribution_Card, THE Distribution_Card SHALL expand in place to reveal the full detail panel (CampaignDetails) using an animated height transition over 250ms.
5. WHEN a Distribution_Card is expanded, THE Distribution_Card SHALL render a visual top border in `--primary` color to indicate the selected state.
6. WHEN a Distribution_Card copy button is clicked, THE Distribution_Card SHALL change the copy icon to a checkmark for 2000ms before reverting, without any toast notification.
7. THE Distribution_Card SHALL animate in with a 300ms `fadeIn + slideUp` transition staggered by 80ms per card index.

---

### Requirement 17: Claim Flow — Decrypt and Reveal

**User Story:** As a recipient, I want a clear, trustworthy decrypt-and-claim flow with the signature moment as a highlight, so that I feel confident about what I'm signing and excited to see my allocation.

#### Acceptance Criteria

1. WHEN a recipient views a finalized, eligible distribution, THE Claim_Flow SHALL present a Glass_Card panel containing: a label "Your allocation", the Encrypted_Reveal component displaying cipher-text, a "Sign to decrypt amount" button, and a disclaimer "This signature authorizes no transactions".
2. THE Claim_Flow "Sign to decrypt amount" button SHALL have a minimum height of 52px, the primary gradient style, and a lock icon to the left of the label.
3. WHEN the wallet signature is awaited, THE Claim_Flow SHALL disable the button, replace its label with a spinner and "Waiting for signature…", and display a brief note below the button.
4. WHEN the FHEVM Gateway is processing decryption (after signature, before result), THE Claim_Flow SHALL display an animated "Decrypting your allocation…" state with a pulsing shield icon and the text "This usually takes 1–3 seconds".
5. WHEN the decrypted amount is returned, THE Claim_Flow SHALL trigger the Encrypted_Reveal animation (cipher-text digits settling left-to-right into the real amount) before enabling the "Claim tokens" button.
6. WHEN the Encrypted_Reveal animation completes, THE Claim_Flow SHALL display the "Claim tokens" button with the primary gradient style at a minimum height of 52px.
7. WHEN the claim transaction is confirmed, THE Claim_Flow SHALL display a success panel with the claimed amount, a checkmark icon, and a "Done" button that collapses the detail panel.
8. IF the wallet address does not appear in the distribution's recipient list, THEN THE Claim_Flow SHALL display a clearly labeled "Not eligible" state with the muted foreground color and no action buttons. The "Not eligible" state SHALL only be shown when the wallet is provably ineligible; it SHALL NOT be shown while eligibility data is still loading.
9. IF the distribution is not yet finalized, THEN THE Claim_Flow SHALL display a "Claiming not yet enabled" state with an estimated readiness note and a clock icon.
10. IF the recipient has already claimed, THEN THE Claim_Flow SHALL display a "Already claimed" state with a checkmark icon and the `--success` color.

---

### Requirement 18: Encrypted Amount Reveal Component

**User Story:** As a recipient, I want the moment my allocation is decrypted to feel like a signature reveal, so that the interaction is memorable and reinforces the privacy concept.

#### Acceptance Criteria

1. WHILE `isRevealing` is `false`, THE Encrypted_Reveal component SHALL display scrambled cipher characters (currency symbols such as ₿₮₽€) cycling at 100ms intervals in place of each digit of the target amount.
2. WHEN `isRevealing` transitions to `true`, THE Encrypted_Reveal component SHALL stop scrambling and settle each digit left-to-right with a 120ms stagger per digit, each individual digit transitioning from cipher-char to real digit over 150ms.
3. THE Encrypted_Reveal component SHALL render the amount in a monospace font at ≥ 40px on desktop and ≥ 32px on mobile, in `font-semibold` weight.
4. THE Encrypted_Reveal component SHALL render non-digit characters (commas, period) as static `text-muted-foreground/50` characters that do not cycle or animate.
5. THE Encrypted_Reveal component SHALL render the token symbol (e.g., "USDC") as a separate `text-xl text-muted-foreground` span to the right of the amount, fading in after the reveal completes.
6. IF `prefers-reduced-motion` is active, THEN THE Encrypted_Reveal component SHALL skip all scrambling and reveal animations and show the final amount instantly with a 150ms opacity fade.
7. THE Encrypted_Reveal component SHALL call the `onRevealComplete` callback 150ms after the last digit settles.


---

### Requirement 19: Accessibility

**User Story:** As a user with accessibility needs, I want the ShieldPay interface to be fully navigable and understandable with assistive technologies, so that I am not excluded from using the dApp.

#### Acceptance Criteria

1. THE ShieldPay_App SHALL maintain a minimum text contrast ratio of 4.5:1 for all body text and interactive labels against their backgrounds, meeting WCAG 2.1 AA.
2. THE ShieldPay_App SHALL display a visible `:focus-visible` ring (2px solid `--ring`, offset 2px) on every interactive element when focused via keyboard.
3. EVERY icon-only button in THE ShieldPay_App SHALL have an `aria-label` attribute describing its action (e.g., "Copy contract address", "Back to home").
4. EVERY form input in THE ShieldPay_App SHALL have a visible `<label>` element associated via `htmlFor`/`id` pairing; placeholder text alone SHALL NOT serve as a label.
5. THE ShieldPay_App SHALL wrap the step indicator in an `<ol>` with `<li>` items and include an `aria-current="step"` attribute on the active step.
6. WHEN a form validation error is displayed, THE ShieldPay_App SHALL associate the error message with its input using `aria-describedby` and `role="alert"` on the error container.
7. THE ShieldPay_App SHALL provide a "Skip to main content" anchor as the first focusable element in the DOM, visually hidden until focused.
8. THE ShieldPay_App SHALL respect the `prefers-reduced-motion: reduce` media query by disabling all non-essential CSS and Framer Motion animations.
9. ALL interactive elements in THE ShieldPay_App SHALL have a minimum Touch_Target size of 44×44px to comply with WCAG 2.5.5 (Target Size).
10. THE Encrypted_Reveal component SHALL include an `aria-live="polite"` region that announces the revealed amount to screen readers once the animation completes.

---

### Requirement 20: Responsive Design

**User Story:** As a mobile user, I want the entire ShieldPay interface to be fully usable on a 375px wide screen, so that I can create and manage distributions from my phone.

#### Acceptance Criteria

1. THE ShieldPay_App SHALL have no horizontal overflow at viewport widths of 375px, 390px, 414px, 768px, 1024px, and 1440px.
2. THE Landing_Page hero headline SHALL scale from ≥ 56px on desktop to ≥ 32px on viewports ≤ 640px without truncation or overflow.
3. THE Creation_Wizard SHALL be fully usable at 375px with no content clipped; all buttons SHALL be full-width on viewports ≤ 640px. WHEN the viewport width is 376px (one pixel above the 375px threshold), buttons SHALL also be full-width to maintain the consistent mobile pattern, as the mobile layout is triggered by the ≤ 640px CSS breakpoint.
4. THE Distribution_Card three-column stats row SHALL collapse to a two-column grid on viewports ≤ 480px and a single column on viewports ≤ 360px.
5. THE Navbar SHALL switch to the hamburger drawer layout on viewports ≤ 767px.
6. THE Feature_Cards grid SHALL render one column on viewports ≤ 767px, two columns on 768–1023px, and three columns on ≥ 1024px.
7. THE ShieldPay_App SHALL support standard device orientations (portrait and landscape) without layout breakage on common mobile screen sizes.

---

### Requirement 21: Animation and Motion System

**User Story:** As a user, I want smooth, purposeful animations throughout the interface that feel polished without being distracting, so that every interaction provides clear visual feedback.

#### Acceptance Criteria

1. THE ShieldPay_App SHALL define three animation durations as Design_Tokens: fast (150ms), base (200ms), slow (300ms), and use them consistently; no animation SHALL exceed 400ms except the Encrypted_Reveal component.
2. ALL entrance animations in THE ShieldPay_App SHALL use `ease-out` easing; all exit animations SHALL use `ease-in` easing.
3. THE ShieldPay_App SHALL animate only `opacity`, `transform` (translate, scale), and `height`/`max-height` CSS properties to maintain 60fps on mid-range devices.
4. THE Landing_Page background gradient blobs SHALL animate using a `keyframes`-based slow drift (16–24s cycle) and SHALL pause when `prefers-reduced-motion` is active.
5. WHEN navigating between Creation_Wizard steps, THE Creation_Wizard step content SHALL animate out with a 150ms `slideLeft + fadeOut` and the new step SHALL animate in with a 200ms `slideRight + fadeIn`.
6. THE Distribution_Card expand/collapse height animation SHALL use Framer Motion's `AnimatePresence` with a 250ms height transition.
7. EVERY button with an async action (deploy, encrypt, claim) SHALL have a loading state using a 20×20px inline spinner (border-based, `--primary` color) replacing the button icon during the operation.

---

### Requirement 22: Glass Card Surface Treatment

**User Story:** As a user, I want a consistent frosted-glass surface on all content containers, so that the UI has a cohesive, premium aesthetic that reinforces the privacy theme.

#### Acceptance Criteria

1. THE ShieldPay_App SHALL apply the `glass-card` utility class (or equivalent Design_Token-driven style) to all content panels, wizard steps, distribution cards, and hero overlays.
2. THE Glass_Card surface SHALL use `backdrop-filter: blur(20px)`, `background: rgba(255,255,255,0.03)`, and `border: 1px solid rgba(255,255,255,0.06)`.
3. THE Glass_Card surface SHALL include a `box-shadow` of `0 8px 32px rgba(0,0,0,0.4)` for depth.
4. WHEN a Glass_Card is hovered on pointer devices (non-touch), THE Glass_Card SHALL transition the border opacity to `rgba(255,255,255,0.10)` over 200ms.
5. THE ShieldPay_App SHALL NOT apply `glass-card` to the Navbar or Footer; those elements use a separate `bg-background/75` with `backdrop-blur-xl` treatment to distinguish navigation chrome from content.

---

### Requirement 23: Typography Hierarchy

**User Story:** As a user, I want clear typographic hierarchy across all pages, so that I can scan content quickly and identify headings, body text, labels, and metadata by visual weight alone.

#### Acceptance Criteria

1. THE ShieldPay_App SHALL use the Inter font family loaded via `next/font/google` as the sole typeface across all text.
2. THE ShieldPay_App SHALL enforce exactly four heading levels in use: page-level (h1, ≥ 32px, font-bold), section-level (h2, 24–28px, font-bold), card-level (h3, 18–20px, font-semibold), and label-level (h4, 14–16px, font-semibold).
3. THE ShieldPay_App SHALL apply `tracking-tight` letter-spacing to all headings (h1–h4) and `tracking-normal` to body text.
4. THE ShieldPay_App SHALL apply a line-height of 1.5 to all body text (paragraph, list items, descriptions) and 1.2–1.3 to all heading text.
5. THE ShieldPay_App SHALL use `font-mono` (system monospace stack) for all contract addresses, transaction hashes, wallet addresses, and numeric allocation values.
6. THE ShieldPay_App SHALL apply gradient text treatment (`bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent`) only to the ShieldPay wordmark and the hero section primary headline; no other text elements SHALL use this treatment.

---

### Requirement 24: Color Usage Consistency

**User Story:** As a developer maintaining the UI, I want color usage to follow strict semantic rules, so that I can predict which color to use in any context without inconsistency or guesswork.

#### Acceptance Criteria

1. THE ShieldPay_App SHALL use `--primary` (violet) exclusively for: primary CTA buttons (regardless of what action the button triggers), active step indicators, the Encrypted_Reveal animation, focus rings, primary badges, and the wordmark gradient. WHEN a primary CTA button triggers an action that results in an error, the button SHALL retain the `--primary` violet style; error feedback SHALL be communicated through separate error message elements using `--destructive`.
2. THE ShieldPay_App SHALL use `--secondary` (cyan) exclusively for: secondary badges, active/live status indicators, connector hover states, and the "Active" distribution badge.
3. THE ShieldPay_App SHALL use `--success` (green) exclusively for: "Claimable" status badges, "Already claimed" states, checkmark icons, and trust badges related to encryption.
4. THE ShieldPay_App SHALL use `--destructive` (red) exclusively for: error messages, validation errors, failed transaction states, and critical alerts.
5. THE ShieldPay_App SHALL use `--muted-foreground` for: secondary descriptions, sub-labels, placeholder text, card metadata, and non-primary icon colors.
6. THE ShieldPay_App SHALL NOT use raw green, orange, yellow, or pink colors anywhere in the UI outside the semantic token assignments listed above.
