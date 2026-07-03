# Installed Tools Summary - Quick Reference

## ✅ What's Installed & How to Use

### 1. 🎬 Framer Motion (Animation Library)
**Status**: ✅ Installed via npm
**Package**: `framer-motion`

**Purpose**: Smooth animations for polished UX (critical for bounty judging)

**How to Use**:
```tsx
import { motion } from 'framer-motion';

// Basic fade-in
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.2 }}
>
  {content}
</motion.div>

// Gateway decryption skeleton
<motion.div
  animate={{ opacity: [0.5, 1, 0.5] }}
  transition={{ duration: 1.5, repeat: Infinity }}
>
  <Skeleton />
</motion.div>
```

**Tell Claude**:
> "Using Framer Motion (installed), create [animation] with 150-300ms duration, transform/opacity only, and reduced-motion support per SKILL.md Section 7."

---

### 2. 🎨 UI/UX Pro Max Skill (Design Intelligence)
**Status**: ✅ Installed at `.kiro/skills/ui-ux-pro-max/SKILL.md`
**Source**: GitHub (nextlevelbuilder/ui-ux-pro-max-skill)
**Inclusion**: Auto (always active)

**Purpose**: Comprehensive design guide customized for confidential airdrop platform

**What It Contains**:
- 50+ UI styles
- 161 color palettes  
- 57 font pairings
- 99 UX guidelines (prioritized for Zama bounty)
- Accessibility checklist (CRITICAL)
- Mobile-first patterns
- Confidential flow UX patterns

**How to Use**:
```
Read .kiro/skills/ui-ux-pro-max/SKILL.md for:
- Quick Reference for Confidential Airdrop UX
- Section 1: Accessibility (CRITICAL)
- Section 2: Touch & Interaction (CRITICAL)
- Section 7: Animation (for Framer Motion)
- Pre-Delivery Checklist (before submission)
```

**Tell Claude**:
> "Follow .kiro/skills/ui-ux-pro-max/SKILL.md guidelines, especially the 'Quick Reference for Confidential Airdrop UX' section. This is for Zama bounty where UX Quality is #1 criterion."

---

### 3. ✨ 21st.dev Magic MCP (AI UI Component Generator)
**Status**: ✅ Configured at `.kiro/settings/mcp.json`
**Package**: `@21st-dev/magic@latest` (via npx)
**API Key**: ✅ Added (user-level scope)

**Purpose**: Generate modern UI components from natural language

**How to Use**:
```
/ui create [component description with requirements]
```

**Examples**:
```
/ui create a wallet connection modal with RainbowKit styling, dark mode, and glassmorphism

/ui build an airdrop claim card with loading states, touch-friendly buttons, and success animation

/ui generate a token allocation display with encrypted balance reveal using EIP-712 signature prompt

/ui create a two-phase unwrap progress stepper with 3 steps and estimated time
```

**Features**:
- Generates React + TypeScript components
- Tailwind CSS + shadcn/ui compatible
- Matches your project's code style
- Includes accessibility features
- SVGL logo integration

**Tell Claude**:
> "Use /ui to generate [component]. Make it dark mode, glassmorphism style, ≥44×44px touch targets, 4.5:1 contrast, and follow Gateway decryption loading patterns from SKILL.md."

---

## 📚 All Project Documentation

### Core Files (Read These!)
1. **PROJECT_SETUP.md** - Complete project context, tech stack, key concepts
2. **CLAUDE_COLLABORATION_GUIDE.md** - How to work with Claude effectively
3. **INSTALLED_TOOLS_SUMMARY.md** - This file (quick reference)
4. **.kiro/skills/ui-ux-pro-max/SKILL.md** - UX guidelines and patterns

### Configuration Files
- `.kiro/settings/mcp.json` - MCP server configuration
- `.kiro/skills/ui-ux-pro-max/SKILL.md` - UI/UX skill

---

## 🎯 Quick Command Reference

### For Starting Work
```
Claude, read these files for project context:
1. PROJECT_SETUP.md (complete setup)
2. CLAUDE_COLLABORATION_GUIDE.md (how to collaborate)
3. .kiro/skills/ui-ux-pro-max/SKILL.md (UX guidelines)

I'm building [feature]. Let's use [tool] to implement it.
```

### For Generating UI
```
Use /ui to create [component] with:
- Dark mode + glassmorphism
- Touch targets ≥44×44px
- 4.5:1 contrast ratio
- Framer Motion animations (150-300ms)
- Gateway decryption loading patterns
- EIP-712 trust signals (if signature needed)
```

### For Animation
```
Add Framer Motion animations following SKILL.md Section 7:
- Duration: 150-300ms
- Transform/opacity only
- Skeleton for >300ms operations
- Respect prefers-reduced-motion
```

### For Review
```
Review [feature] against:
- SKILL.md Pre-Delivery Checklist
- PROJECT_SETUP.md Pre-Submission Checklist

Focus on: Accessibility, mobile UX, loading states, error recovery
```

---

## 🎨 Design System Quick Copy-Paste

### Colors
```typescript
const colors = {
  primary: 'hsl(262, 83%, 58%)',    // Deep purple
  secondary: 'hsl(200, 98%, 39%)',  // Cyan
  success: 'hsl(142, 76%, 36%)',    // Green
  error: 'hsl(0, 84%, 60%)',        // Red
  background: 'hsl(224, 71%, 4%)',  // Deep dark
  foreground: 'hsl(213, 31%, 91%)', // Light text
};
```

### Typography
```typescript
const typography = {
  fontFamily: 'Inter, sans-serif',
  fontSize: {
    xs: '12px',
    sm: '14px',
    base: '16px',
    lg: '18px',
    xl: '24px',
    '2xl': '32px',
    '3xl': '48px',
  },
  lineHeight: {
    body: '1.5',
    heading: '1.2',
  },
};
```

### Spacing
```typescript
const spacing = {
  scale: [0, 4, 8, 12, 16, 24, 32, 48, 64],
  touchSpacing: 8, // minimum between touch targets
  touchTarget: 44, // minimum tap area size
};
```

### Animation
```typescript
const animation = {
  duration: {
    fast: '150ms',
    base: '200ms',
    slow: '300ms',
  },
  easing: {
    enter: 'ease-out',
    exit: 'ease-in',
  },
};
```

---

## ⚠️ Critical Rules (Always Follow)

### Accessibility (CRITICAL for Bounty)
- ✅ 4.5:1 contrast ratio minimum
- ✅ Touch targets ≥44×44px
- ✅ Visible focus indicators (2-4px)
- ✅ Keyboard navigation support
- ✅ Screen reader labels (aria-label, alt text)
- ✅ Respect prefers-reduced-motion

### Icons
- ✅ Use Lucide React
- ❌ NO EMOJIS as icons

### Loading States (Gateway Decryption)
- ✅ Show skeleton for >300ms operations
- ✅ "Decrypting your allocation..." message
- ✅ Timeout feedback after 5s
- ✅ Cache decrypted results

### EIP-712 Signatures
- ✅ Clear explanation before request
- ✅ "No transaction cost" message
- ✅ Trust signals (shield icon)
- ❌ Never "Sign to continue" (too vague)

### Two-Phase Unwrap
- ✅ Step indicators (1/3, 2/3, 3/3)
- ✅ Progress bar
- ✅ Estimated time display
- ✅ Clear status messages per step

---

## 🚀 Ready to Build?

### Tell Claude:
```
We're building a confidential airdrop platform for Zama Developer Program.

Tools installed:
1. Framer Motion - for smooth animations
2. UI/UX Pro Max Skill - design guidelines at .kiro/skills/ui-ux-pro-max/SKILL.md
3. Magic MCP - use /ui for component generation

Please read:
- PROJECT_SETUP.md
- CLAUDE_COLLABORATION_GUIDE.md  
- .kiro/skills/ui-ux-pro-max/SKILL.md

Then let's [start with first feature/create project spec/generate first component].

Remember: UX Quality is the #1 judging criterion!
```

---

**Pro Tip**: Keep this file open for quick reference while building. Use the command templates above to give Claude clear, context-aware instructions!
