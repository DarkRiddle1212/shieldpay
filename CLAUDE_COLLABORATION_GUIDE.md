# How to Collaborate with Claude on This Project

## 🎯 Quick Context Prompts

### Starting a New Feature
```
I'm building [feature name] for our confidential airdrop platform.

Context:
- Read PROJECT_SETUP.md for installed tools
- Read .kiro/skills/ui-ux-pro-max/SKILL.md for UX guidelines
- This is for Zama Developer Program (UX Quality is #1 criterion)
- Using Next.js 15 + React 19 + TypeScript + Tailwind + shadcn/ui
- Framer Motion for animations
- Magic MCP available via /ui command

Please [specific task].
```

### Generating UI Components
```
Use /ui to create [component description] with these requirements:
- Dark mode primary (glassmorphism style)
- Follow Gateway decryption loading patterns (1-3s delays)
- EIP-712 signature needs trust signals
- Touch targets ≥44×44px
- 4.5:1 contrast ratio

Reference: .kiro/skills/ui-ux-pro-max/SKILL.md
- Quick Reference for Confidential Airdrop UX
- Section 1 (Accessibility)
- Section 2 (Touch & Interaction)
```

### Implementing Animations
```
Using Framer Motion (already installed), create animations for [feature].

Follow these rules from .kiro/skills/ui-ux-pro-max/SKILL.md:
- Duration: 150-300ms for micro-interactions
- Animate transform/opacity only (performance)
- Skeleton screens for >300ms operations
- Respect prefers-reduced-motion
- Exit animations 60-70% of enter duration
```

### Reviewing Code
```
Review this [component/page] against:

.kiro/skills/ui-ux-pro-max/SKILL.md Pre-Delivery Checklist:
- Accessibility (contrast, focus, keyboard)
- Touch targets ≥44×44px
- Mobile responsiveness (375px+)
- Loading states for async operations
- Dark mode compatibility

Confidential Flow Specifics:
- Gateway decryption progress (1-3s)
- EIP-712 trust signals
- Two-phase unwrap step indicators
```

## 🛠️ Tool-Specific Commands

### For UI Components (Magic MCP)
```
/ui create a wallet connection modal that:
- Uses RainbowKit styling
- Shows network selection
- Displays shortened address (0x1234...5678)
- Has disconnect option
- Dark mode with glassmorphism
- Touch-friendly buttons (≥44×44px)
```

### For Animations (Framer Motion)
```
Add Framer Motion animations to [component]:
- Fade in on mount (opacity 0 → 1, 200ms)
- Slide up on mount (y: 20 → 0)
- Skeleton shimmer during Gateway decryption
- Success checkmark scale animation (0.8 → 1 → 0.95)
- Respect prefers-reduced-motion
```

### For UX Guidance
```
According to .kiro/skills/ui-ux-pro-max/SKILL.md, what are the:
- Best practices for [specific topic]
- Anti-patterns to avoid for [feature]
- Accessibility requirements for [element]
- Mobile-first considerations for [component]
```

## 📖 Key Files to Reference

### Always Read First
1. **PROJECT_SETUP.md** - Complete project context
2. **.kiro/skills/ui-ux-pro-max/SKILL.md** - UX guidelines

### When Implementing Features
3. **Quick Reference sections** in SKILL.md for specific needs
4. **Pre-Delivery Checklist** before considering feature complete

## 🎨 Design System Quick Reference

### Colors (Dark Mode Primary)
```typescript
primary: 'hsl(262, 83%, 58%)'    // Deep purple
secondary: 'hsl(200, 98%, 39%)'  // Cyan
success: 'hsl(142, 76%, 36%)'    // Green
error: 'hsl(0, 84%, 60%)'        // Red
background: 'hsl(224, 71%, 4%)'  // Deep dark
foreground: 'hsl(213, 31%, 91%)' // Light text
```

### Typography
- Font: Inter or Manrope
- Base: 16px (never <16px on mobile)
- Scale: 12/14/16/18/24/32/48
- Line height: 1.5-1.75

### Spacing
- Scale: 4px/8px increments
- Touch spacing: ≥8px between targets

### Icons
- Library: Lucide React
- Rule: NO EMOJIS

## ⚠️ Critical Rules to Always Follow

### Accessibility (CRITICAL for Bounty)
- Minimum 4.5:1 contrast ratio
- Touch targets ≥44×44px
- Visible focus indicators (2-4px)
- Keyboard navigation support
- Screen reader labels
- Respect prefers-reduced-motion

### Gateway Decryption UX (Project-Specific)
```tsx
// Good: Clear progress feedback
<div className="space-y-2">
  <Skeleton className="h-8 w-32" />
  <p className="text-sm text-muted-foreground">
    Decrypting your allocation...
  </p>
</div>

// Timeout handling
{isSlowDecryption && (
  <p className="text-amber-500">
    Taking longer than expected. Please wait...
  </p>
)}
```

### EIP-712 Signature UX (Project-Specific)
```tsx
// Good: Trust signals
<Alert>
  <ShieldCheck className="h-4 w-4" />
  <AlertTitle>Verify Your Allocation</AlertTitle>
  <AlertDescription>
    Sign to decrypt your airdrop amount.
    No transaction cost. No tokens will be moved.
  </AlertDescription>
</Alert>
```

### Two-Phase Unwrap UX (Project-Specific)
```tsx
// Good: Step indicator
<Steps current={currentStep}>
  <Step title="Burn" description="Mark for decryption" />
  <Step title="Decrypt" description="Gateway processing" />
  <Step title="Claim" description="Receive tokens" />
</Steps>

<p className="text-sm">
  Step {currentStep + 1} of 3 • Usually takes 10-30 seconds
</p>
```

## 🚫 Common Anti-Patterns to Avoid

### UI
- ❌ Using emojis as icons (use Lucide React)
- ❌ Touch targets <44×44px
- ❌ Text contrast <4.5:1
- ❌ Placeholder-only labels
- ❌ Random colors (use semantic tokens)

### Animations
- ❌ Animating width/height/top/left (use transform)
- ❌ Duration >500ms for micro-interactions
- ❌ No reduced-motion support
- ❌ Decorative-only animations

### Confidential Flow
- ❌ "Sign to continue" (too vague)
- ❌ No loading state during Gateway decryption
- ❌ Instant state changes (no feedback)
- ❌ No timeout handling for slow operations
- ❌ No step indicators for multi-phase flows

## 📝 Example Prompts by Feature

### Wallet Connection
```
Using /ui, create a wallet connection button that:
- Integrates with RainbowKit
- Shows "Connect Wallet" when disconnected
- Shows shortened address (0x1234...5678) when connected
- Has network indicator (Sepolia badge)
- Dark mode with glassmorphism
- Touch-friendly (≥44×44px)
- Loading state during connection
```

### Claim Flow
```
Build an airdrop claim component following these patterns:

1. Initial state: Show encrypted allocation (0x...)
2. On "View Allocation" click:
   - Show EIP-712 signature prompt with trust signals
   - Display loading skeleton (1-3s Gateway decryption)
   - Reveal decrypted amount with fade-in animation
3. On "Claim" click:
   - Show loading state
   - Success: Show checkmark + amount with scale animation
   - Error: Show clear recovery path

Reference: .kiro/skills/ui-ux-pro-max/SKILL.md
- Loading States (Gateway Decryption)
- EIP-712 Signature UX
```

### Data Table
```
Generate a recipient data table using /ui:
- Columns: Address, Allocation (encrypted), Status, Actions
- Sortable by address and status
- Pagination (50 items per page)
- Loading skeleton while fetching
- Empty state with helpful message
- Mobile-responsive (stack on small screens)
- Dark mode compatible
```

### Progress Stepper
```
Create a two-phase unwrap progress component:
- Step 1: Burn confidential tokens
- Step 2: Wait for Gateway decryption (show spinner)
- Step 3: Claim ERC-20 tokens

Requirements:
- Visual step indicator (1/3, 2/3, 3/3)
- Progress bar showing completion
- Estimated time display
- Allow cancel only in Step 1
- Clear status messages per step
- Framer Motion transitions between steps
```

## 🎯 Quality Checklist Prompt

Before marking any feature complete, use this:

```
Review [feature/component] against these checklists:

1. PROJECT_SETUP.md → Pre-Submission Checklist
2. .kiro/skills/ui-ux-pro-max/SKILL.md → Pre-Delivery Checklist

Specifically verify:
- ✅ Accessibility (contrast, focus, keyboard, screen reader)
- ✅ Touch targets ≥44×44px
- ✅ Mobile responsiveness (375px+)
- ✅ Dark mode compatibility
- ✅ Loading states for async operations
- ✅ Error recovery paths
- ✅ Framer Motion animations (150-300ms, reduced-motion support)
- ✅ Gateway decryption feedback (1-3s delays)
- ✅ EIP-712 signature trust signals
- ✅ No emojis as icons (Lucide React only)

Generate a checklist report.
```

---

## 💡 Pro Tips

1. **Always start with context**: Read PROJECT_SETUP.md and SKILL.md
2. **Use /ui for rapid prototyping**: Generate initial component structure
3. **Reference SKILL.md for UX decisions**: Don't guess accessibility rules
4. **Test mobile-first**: Start at 375px, scale up
5. **Focus on UX**: It's the #1 judging criterion
6. **Iterate with feedback**: Review against checklists frequently

Remember: We're building hand-in-hand. I know the context, you do the implementation. Reference these guides for every feature!
