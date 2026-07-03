# 👋 Start Here - Onboarding Guide for Claude

## 🎯 Project Overview

We're building a **Confidential Token Distribution Platform** (airdrops/disperse) for the **Zama Developer Program Season 3 Special Bounty Track**.

**Critical**: **UX Quality is the #1 judging criterion**

## 📖 Required Reading (In Order)

When starting a new Claude session, read these files in order:

### 1️⃣ First: Read This File (START_HERE.md)
You're here! Continue reading below.

### 2️⃣ Second: PROJECT_SETUP.md
**What's in it**:
- Complete project context and goals
- All installed tools and their purpose
- Tech stack details
- Key technologies explained (FHEVM, ERC-7984, EIP-712)
- Design system recommendations
- Pre-submission checklist

**Why read it**: Understand what we're building and why.

### 3️⃣ Third: INSTALLED_TOOLS_SUMMARY.md
**What's in it**:
- Quick reference for all installed tools
- How to use each tool
- Command templates
- Design system copy-paste values
- Critical rules to always follow

**Why read it**: Know what tools are available and how to use them.

### 4️⃣ Fourth: CLAUDE_COLLABORATION_GUIDE.md
**What's in it**:
- How to collaborate effectively
- Context prompts for different scenarios
- Tool-specific commands
- Example prompts by feature
- Quality checklist prompts

**Why read it**: Learn how to work with me effectively.

### 5️⃣ Fifth: .kiro/skills/ui-ux-pro-max/SKILL.md
**What's in it**:
- Comprehensive UX guidelines (99 rules)
- Accessibility requirements (CRITICAL)
- Mobile-first patterns
- Animation best practices
- Confidential flow UX patterns (custom for this project)
- Pre-delivery checklist

**Why read it**: This guides ALL design decisions. UX is the #1 criterion.

---

## 🛠️ Tools Available

### 1. Framer Motion (Animation)
**Status**: ✅ Installed
**How to use**: Import and use React components
```tsx
import { motion } from 'framer-motion';
<motion.div animate={{ opacity: 1 }} />
```

### 2. UI/UX Pro Max Skill (Design Guide)
**Status**: ✅ Active at `.kiro/skills/ui-ux-pro-max/SKILL.md`
**How to use**: Reference for all design decisions
```
Read .kiro/skills/ui-ux-pro-max/SKILL.md for [topic]
```

### 3. Magic MCP (UI Component Generator)
**Status**: ✅ Configured with API key
**How to use**: Use `/ui` command
```
/ui create [component description]
```

---

## 🚀 Quick Start Commands

### Starting a New Session
```
Claude, this is a new session. Please read in order:
1. START_HERE.md (this file)
2. PROJECT_SETUP.md (project context)
3. INSTALLED_TOOLS_SUMMARY.md (tools reference)
4. CLAUDE_COLLABORATION_GUIDE.md (collaboration guide)
5. .kiro/skills/ui-ux-pro-max/SKILL.md (UX guidelines)

After reading, confirm you understand:
- We're building a confidential airdrop platform
- UX Quality is #1 judging criterion
- You have Framer Motion, UI/UX Pro Max skill, and Magic MCP available
- You should follow SKILL.md for all design decisions

Then let's [next step].
```

### Generating a Component
```
Use /ui to generate [component] following:
- .kiro/skills/ui-ux-pro-max/SKILL.md (especially Confidential Airdrop UX section)
- Dark mode + glassmorphism style
- Touch targets ≥44×44px
- 4.5:1 contrast ratio
- Gateway decryption loading patterns
- EIP-712 signature trust signals
```

### Reviewing Code
```
Review [component/feature] against:
1. .kiro/skills/ui-ux-pro-max/SKILL.md Pre-Delivery Checklist
2. PROJECT_SETUP.md Pre-Submission Checklist

Generate a compliance report.
```

---

## 🎯 Project Goals Recap

### What We're Building
A platform where:
1. Admins create confidential airdrops (amounts encrypted)
2. Recipients claim tokens (amounts stay hidden from public)
3. Recipients sign EIP-712 to decrypt their own allocation
4. Two-phase unwrap: Burn → Decrypt → Claim

### Key Technologies
- **FHEVM**: Smart contracts on encrypted data
- **ERC-7984**: Confidential token standard
- **Gateway**: Decrypts data (takes 1-3s, needs good UX)
- **EIP-712**: Signature for reencryption

### Critical UX Challenges
1. **Gateway Decryption**: 1-3s delays → needs skeleton/progress
2. **EIP-712 Signatures**: Must not feel like phishing → needs trust signals
3. **Two-Phase Unwrap**: Complex flow → needs step indicators
4. **Mobile-First**: Crypto users on mobile → touch targets ≥44×44px
5. **Accessibility**: Required for bounty → 4.5:1 contrast, keyboard nav

---

## ⚠️ Critical Rules (Never Violate)

### Accessibility (CRITICAL for Bounty)
- ✅ 4.5:1 contrast ratio
- ✅ Touch targets ≥44×44px
- ✅ Visible focus indicators
- ✅ Keyboard navigation
- ✅ Screen reader support
- ✅ Respect prefers-reduced-motion

### Icons & Visuals
- ✅ Use Lucide React icons
- ❌ **NEVER use emojis as icons**

### Loading States
- ✅ Show skeleton for >300ms operations
- ✅ Gateway decryption needs "Decrypting..." message
- ✅ Timeout feedback after 5s

### Signatures
- ✅ Clear explanation before EIP-712 request
- ✅ "No transaction cost" message
- ✅ Shield/lock icon for trust
- ❌ Never generic "Sign to continue"

### Animations
- ✅ 150-300ms duration
- ✅ Transform/opacity only
- ✅ Reduced-motion support
- ❌ No decorative-only animations

---

## 📋 Common Workflows

### Creating a New Feature
1. Read relevant sections of SKILL.md
2. Generate initial component with `/ui`
3. Add Framer Motion animations (150-300ms)
4. Test accessibility (contrast, touch targets, keyboard)
5. Test mobile (375px+, landscape)
6. Review against Pre-Delivery Checklist

### Implementing Confidential Flows
1. Identify async operations (Gateway, transactions)
2. Add loading skeletons (>300ms operations)
3. Add progress indicators (step 1/3, 2/3, 3/3)
4. Add timeout handling (>5s waits)
5. Add error recovery paths
6. Test end-to-end flow

### Before Marking Complete
1. Run through SKILL.md Pre-Delivery Checklist
2. Run through PROJECT_SETUP.md Pre-Submission Checklist
3. Test on 375px (iPhone SE)
4. Test in landscape orientation
5. Test dark mode (primary)
6. Test with screen reader
7. Test keyboard navigation

---

## 💡 Pro Tips

1. **Always reference SKILL.md** - Don't guess accessibility rules
2. **Use /ui for rapid prototyping** - Generate initial structure quickly
3. **Test mobile-first** - Start at 375px, scale up
4. **Focus on UX** - It's the #1 judging criterion
5. **Show progress** - Every async operation needs feedback
6. **Build trust** - EIP-712 signatures need clear explanations

---

## 🎬 What to Do Next

After reading all the files above, you're ready to:

### Option 1: Create Project Spec
```
Let's create a comprehensive spec for the confidential airdrop platform.
Start with requirements gathering using the Zama bounty criteria.
```

### Option 2: Set Up Project Structure
```
Let's initialize the Next.js + Foundry project structure using
the FHEVM React template as a reference.
```

### Option 3: Generate First Component
```
Use /ui to generate a wallet connection modal that follows
the design system in PROJECT_SETUP.md and UX patterns in SKILL.md.
```

### Option 4: Build Specific Feature
```
I want to build [specific feature]. Read the relevant sections
of SKILL.md and let's implement it with proper UX patterns.
```

---

## 🆘 If You're Lost

**Quick Recovery**:
```
Claude, I need to reset context. Please:
1. Read START_HERE.md
2. Confirm the project goal (confidential airdrop platform)
3. Confirm available tools (Framer Motion, SKILL.md, Magic MCP)
4. Confirm critical rule (UX Quality is #1)
5. Ask me what I want to build next
```

---

**Remember**: We're building this hand-in-hand. I provide context and requirements. You implement with the tools available. Always reference the documentation files when making decisions.

Ready? Tell me what you want to build! 🚀
