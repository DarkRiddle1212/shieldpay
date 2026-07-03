# Confidential Airdrop Platform - Project Setup Summary

## 🎯 Project Goal

Building a **confidential token distribution platform** (airdrops/disperse) for the **Zama Developer Program Season 3 Special Bounty Track**.

**Key Judging Criterion**: **UX Quality is #1**

## 📦 What We've Installed

### 1. **Framer Motion** (Animation Library)
- **Package**: `framer-motion`
- **Installed via**: `npm install framer-motion`
- **Purpose**: Smooth animations and transitions for polished UX
- **Critical for**: 
  - Loading states during Gateway decryption (1-3s delays)
  - Page transitions
  - Micro-interactions (button presses, modal animations)
  - Staggered list animations for airdrop allocations

**How to Use**:
```tsx
import { motion } from 'framer-motion';

// Loading skeleton animation
<motion.div
  animate={{ opacity: [0.5, 1, 0.5] }}
  transition={{ duration: 1.5, repeat: Infinity }}
>
  <Skeleton className="h-8 w-32" />
</motion.div>

// Smooth page transition
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
>
  {content}
</motion.div>
```

### 2. **UI/UX Pro Max Skill** (Design Intelligence)
- **Location**: `.kiro/skills/ui-ux-pro-max/SKILL.md`
- **Source**: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- **Purpose**: Comprehensive design guide customized for this project
- **Includes**:
  - 50+ UI styles
  - 161 color palettes
  - 57 font pairings
  - 99 UX guidelines prioritized for Zama bounty
  - Accessibility checklist (CRITICAL for submission)
  - Mobile-first design patterns
  - Animation best practices

**Customized For This Project**:
- Gateway decryption loading patterns
- EIP-712 signature UX (must not feel like phishing)
- Two-phase unwrap flow guidance
- Crypto/Web3 design standards
- Dark mode as primary theme

**How to Use**:
When designing or implementing UI:
1. Reference `.kiro/skills/ui-ux-pro-max/SKILL.md`
2. Follow priority rules: Accessibility → Touch & Interaction → Performance → Style
3. Use Quick Reference sections for specific needs (forms, navigation, charts)
4. Review Pre-Delivery Checklist before bounty submission

**Key Rules to Remember**:
- Minimum 44×44px touch targets
- 4.5:1 contrast ratio for text
- Show skeleton screens for >300ms operations
- Gateway decryption needs clear progress feedback
- EIP-712 signatures need trust signals

### 3. **21st.dev Magic MCP Server** (AI UI Component Generator)
- **Package**: `@21st-dev/magic@latest`
- **Configured in**: `.kiro/settings/mcp.json`
- **Command**: `npx -y @21st-dev/magic@latest`
- **API Key**: ✅ Configured (user-level scope)
- **Purpose**: Generate modern UI components from natural language descriptions

**How to Use**:
Use the `/ui` command followed by your description:

```
/ui create a wallet connection modal with RainbowKit styling
/ui build an airdrop claim card with loading states and glassmorphism
/ui generate a token allocation display with encrypted balance reveal
/ui create a signature prompt dialog with trust indicators
/ui build a data table for airdrop recipients with sorting
/ui generate a two-phase unwrap progress stepper
```

**What Magic MCP Provides**:
- Modern React components (Next.js compatible)
- TypeScript support
- Tailwind CSS styling
- shadcn/ui integration
- Accessibility compliance
- Code style matching
- SVGL logo integration

**Perfect For**:
- Wallet connection modals
- Claim flow components
- Allocation cards
- Loading states
- EIP-712 signature prompts
- Data tables
- Progress indicators
- Success/error modals

## 🏗️ Tech Stack Context

Based on research, the recommended stack for this project:

### Frontend
- **Framework**: Next.js 15 (App Router) + React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Animations**: Framer Motion ✅ (already installed)
- **Wallet**: RainbowKit + wagmi v2 + viem
- **FHEVM SDK**: `@zama-fhe/sdk` + `@zama-fhe/react-sdk` v3
- **Icons**: Lucide React (no emojis!)

### Smart Contracts
- **Framework**: Foundry (with `forge-fhevm` plugin)
- **Language**: Solidity 0.8.27
- **Libraries**: 
  - `fhevm-solidity` (core TFHE library)
  - OpenZeppelin Confidential Contracts (ERC-7984)
- **Testing**: `forge-fhevm` with `FhevmTest` base

### Deployment
- **Local**: Anvil + FHEVM cleartext host
- **Testnet**: Sepolia (Zama's primary testnet)

## 📚 Key Technologies to Understand

### 1. FHEVM (Fully Homomorphic Encryption Virtual Machine)
**What it is**: Enables confidential smart contracts where data stays encrypted during computation.

**Key Concepts**:
- **Encrypted Types**: `euint64`, `euint32`, `ebool`, `eaddress`
- **TFHE Library**: `FHE.add()`, `FHE.mul()`, `FHE.eq()`, etc.
- **ACL (Access Control)**: `FHE.allow()`, `FHE.allowThis()`, `FHE.allowTransient()`
- **Gateway Decrypt Pattern**: Async decryption via KMS (takes 1-3s)

**Critical UX Impact**:
- Gateway decryption = 1-3 second delays → needs excellent loading UX
- Must show progress: "Decrypting your allocation..."
- Cache decrypted results to avoid re-signing

### 2. ERC-7984 Confidential Token Standard
**What it is**: ERC-20-like token where balances and amounts are encrypted (`bytes32` handles).

**Key Differences from ERC-20**:
- No `allowance` → uses time-limited **operators** instead
- **Shield/Unshield** (wrap/unwrap ERC-20 ↔ ERC-7984)
- **Two-phase unwrap**: Burn → Wait for decryption → Claim

**UX Implications**:
- Two-phase flows need step indicators (1/3, 2/3, 3/3)
- Must explain: "Burning tokens...", "Decrypting amount...", "Claiming..."
- Show estimated time: "Usually takes 10-30 seconds"

### 3. EIP-712 Signatures for Reencryption
**What it is**: Users sign messages to decrypt their own encrypted balances.

**Why Needed**:
- FHEVM ciphertexts encrypted under network key
- User signs EIP-712 message to prove ownership
- KMS re-encrypts ciphertext under user's public key
- User decrypts locally

**Critical UX**:
```tsx
// Good: Clear explanation
<Alert>
  <ShieldCheck className="h-4 w-4" />
  <AlertTitle>Verify Your Allocation</AlertTitle>
  <AlertDescription>
    Sign this message to decrypt your airdrop amount.
    This signature does NOT authorize any transactions.
  </AlertDescription>
</Alert>
```

**Anti-Patterns**:
- ❌ "Sign to continue" (too vague)
- ❌ No explanation of why signature is needed
- ❌ Multiple signatures for same data
- ✅ "Sign to decrypt your allocation"
- ✅ "No transaction cost"
- ✅ Lock/shield icon for trust

### 4. TokenOps Airdrop Pattern
**What we know**:
- Each airdrop handles one confidential ERC-7984 token
- Recipient addresses are **public**
- Token amounts are **encrypted**
- Claim flow: `claim()` → receive encrypted amount → sign to decrypt

## 🎯 Design System Recommendations

Based on UI/UX Pro Max skill and crypto product research:

### Style
- **Primary**: Glassmorphism or Minimalism with dark mode
- **Effects**: Subtle blur, soft shadows, gradient borders

### Colors
```typescript
const theme = {
  colors: {
    primary: 'hsl(262, 83%, 58%)',    // Deep purple (trust)
    secondary: 'hsl(200, 98%, 39%)',  // Cyan (crypto)
    success: 'hsl(142, 76%, 36%)',    // Green
    error: 'hsl(0, 84%, 60%)',        // Red
    background: 'hsl(224, 71%, 4%)',  // Deep dark
    foreground: 'hsl(213, 31%, 91%)', // Light text
  },
};
```

### Typography
- **Font**: Inter or Manrope (modern sans-serif)
- **Base size**: 16px (avoid iOS zoom)
- **Line height**: 1.5-1.75 for body text
- **Scale**: 12/14/16/18/24/32/48

### Icons
- **Library**: Lucide React
- **Rule**: NO EMOJIS as icons (critical for professional appearance)

## 🚀 How to Collaborate with Claude

### When Building UI Components

**Say**:
```
Read .kiro/skills/ui-ux-pro-max/SKILL.md, especially:
- Section 2 (Touch & Interaction - CRITICAL)
- Section 1 (Accessibility - CRITICAL) 
- "Quick Reference for Confidential Airdrop UX"

Then use /ui to generate a [component description] that follows
the Gateway decryption loading patterns and EIP-712 signature UX.
```

### When Implementing Animations

**Say**:
```
Using Framer Motion, create smooth animations for [feature] that:
- Use 150-300ms duration (per UI/UX Pro Max rule)
- Animate transform/opacity only (performance)
- Show skeleton screens for >300ms operations
- Respect prefers-reduced-motion

Reference: .kiro/skills/ui-ux-pro-max/SKILL.md Section 7 (Animation)
```

### When Designing Forms/Flows

**Say**:
```
Design a [form/flow] following these rules from UI/UX Pro Max skill:
- Visible labels (not placeholder-only)
- Error messages below related field
- Loading → Success/Error states on submit
- Inline validation on blur
- Progressive disclosure for complex options

Also ensure:
- Gateway decryption shows progress (1-3s)
- EIP-712 signatures have trust signals
- Two-phase unwrap has step indicators
```

### When Reviewing Code

**Say**:
```
Review this code against the Pre-Delivery Checklist in
.kiro/skills/ui-ux-pro-max/SKILL.md, specifically:
- Accessibility (contrast, focus states, keyboard nav)
- Touch targets ≥44×44px
- Mobile responsiveness
- Loading states for async operations
- Dark mode compatibility
```

## 📋 Pre-Submission Checklist

Before submitting to Zama Developer Program, verify:

### Visual Quality
- [ ] Dark mode works perfectly (primary use case)
- [ ] Light mode also functional
- [ ] All icons are Lucide React (no emojis)
- [ ] Consistent spacing using 4px/8px scale
- [ ] Professional color palette

### Interaction
- [ ] Gateway decryption shows skeleton/progress
- [ ] EIP-712 signature has clear explanation
- [ ] All buttons show loading states
- [ ] Touch targets ≥44×44px on mobile
- [ ] Keyboard navigation works

### Accessibility (CRITICAL)
- [ ] All text meets 4.5:1 contrast ratio
- [ ] Focus indicators visible
- [ ] Screen reader tested
- [ ] All images have alt text
- [ ] Forms have proper labels
- [ ] Animations respect `prefers-reduced-motion`

### Mobile Experience
- [ ] Tested on 375px (iPhone SE)
- [ ] Tested in landscape
- [ ] No horizontal scroll
- [ ] Touch targets comfortable

### Performance
- [ ] Lighthouse score >90
- [ ] First Contentful Paint <1.5s
- [ ] Time to Interactive <3.5s
- [ ] No layout shift (CLS <0.1)

### Confidential Flow Specifics
- [ ] Claim flow clear and intuitive
- [ ] Loading states during Gateway decryption
- [ ] Error recovery paths defined
- [ ] Timeout handling (>5s waits)
- [ ] Success confirmation clear

## 📖 Resources

### Documentation
- **Zama Protocol**: https://docs.zama.ai/protocol
- **ERC-7984 Standard**: https://eips.ethereum.org/EIPS/eip-7984
- **FHEVM React Template**: https://github.com/zama-ai/fhevm-react-template
- **OpenZeppelin Confidential**: https://docs.openzeppelin.com/confidential-contracts

### UI/UX
- **shadcn/ui**: https://ui.shadcn.com
- **Framer Motion**: https://www.framer.com/motion
- **Lucide Icons**: https://lucide.dev
- **WCAG Guidelines**: https://www.w3.org/WAI/WCAG21/quickref

### MCP Tools
- **21st.dev Magic**: https://21st.dev/magic
- **21st.dev Components**: https://21st.dev

## 🎬 Next Steps

1. **Create Project Spec** - Define requirements, design, and tasks
2. **Set Up Project Structure** - Initialize Next.js + Foundry
3. **Generate Design System** - Use UI/UX Pro Max recommendations
4. **Build Core Components** - Use Magic MCP for rapid development
5. **Implement FHEVM Integration** - Connect to Zama Protocol
6. **Test & Polish** - Focus on UX (judging criterion #1)
7. **Submit to Bounty** - With 3-minute video and documentation

---

**Remember**: Every design decision should prioritize **user clarity, trust signals, and smooth interactions**. UX Quality is the #1 judging criterion for the Zama bounty!
