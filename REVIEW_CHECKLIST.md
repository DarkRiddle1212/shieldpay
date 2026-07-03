# ShieldPay UX Execution Review Checklist

## Quick Start
**Dev Server:** `http://localhost:3000`  
**Build Status:** ✅ Passing (no TypeScript errors)

---

## 1. THE SIGNATURE MOMENT: Claim Screen Reveal ⭐

### Where to Test
1. Go to: `http://localhost:3000/dashboard`
2. Click on any distribution card
3. Look for "Sign to decrypt amount" button
4. Click it to trigger the reveal animation

### What to Look For
- [ ] **Before**: Scrambled cipher characters cycling (₮4₮8₮2₮7₮1)
- [ ] **During**: Digits settle left-to-right like vault tumblers
- [ ] **After**: Clean monospace number (1,234.5 USDC)
- [ ] **Duration**: Feels substantial but not slow (~600-800ms)
- [ ] **Font**: Numbers use monospace (looks different from body text)

### Red Flags
❌ Numbers fade in generically (should be tumbler effect)  
❌ All digits appear at once (should be staggered)  
❌ Font looks like body text (should be monospace)  
❌ Animation feels too fast (<400ms) or too slow (>1000ms)

---

## 2. TYPOGRAPHY DISCIPLINE

### Where to Check
Visit each screen and look at numbers vs. text:

#### Homepage (`/`)
- [ ] Headline "Private Token Payments" uses Inter (sans-serif)
- [ ] Stats in right card (1,234, $2.4M, 45.2K) use **monospace**

#### Dashboard (`/dashboard`)
- [ ] Page title "Your distributions" uses Inter
- [ ] Recipient count badge uses **monospace**

#### Create (`/create`)
- [ ] Labels ("Distribution name", "Token address") use Inter
- [ ] Token address input uses **monospace**
- [ ] Allocation amounts in table use **monospace**

#### Claim Screen (Dashboard → Select card)
- [ ] Revealed amount uses **monospace** (large, bold)
- [ ] Symbol "USDC" uses Inter (smaller, muted)

### How to Verify
**Monospace check:** Numbers should have fixed-width characters (all digits same width)  
**Inter check:** Letters should have variable width (i is narrower than m)

---

## 3. COPY VOICE AUDIT

### Global Replace Check
Open each page and verify these terms **never** appear:

❌ **Forbidden Terms:**
- "Campaign" (use "Distribution")
- "Recipients" (use "People to pay")
- "Finalize campaign" (use "Enable claiming")
- "Your campaigns" (use "Your distributions")
- "Sign to continue" (use "Sign to decrypt amount")
- Generic "Success!" (use specific verbs like "Distribution deployed")

✅ **Required Terms:**
- "Distribution" (for the payment itself)
- "People to pay" (for recipient count)
- "Enable claiming" (for finalization action)
- "Claim tokens" (for recipient action)
- Plain language errors (no hex codes visible)

### Where to Check
- [ ] Homepage hero: "Private Token Payments"
- [ ] Homepage nav: "Create", "Distributions" (not Dashboard)
- [ ] Dashboard header: "Your distributions"
- [ ] Dashboard empty state: "You haven't created a distribution yet"
- [ ] Create page: "Create distribution", "Add people to pay (CSV)"
- [ ] Claim screen: "Sign to decrypt amount", "Enable claiming"

---

## 4. RESTRAINT CHECK: What Should Be Gone

### Homepage (`/`)
- [ ] **REMOVED**: Giant "01/02/03" numbered badges in "How It Works"
- [ ] **KEPT**: Simple card layout with titles only
- [ ] **REMOVED**: Excessive gradients (hero + features should be mostly flat)
- [ ] **KEPT**: Gradient on hero headline only

### Throughout
- [ ] No redundant icons next to self-explanatory text
- [ ] Status badges are simple (not over-styled)
- [ ] Empty states have ONE clear CTA (not multiple competing actions)

### Red Flags
❌ Numbered badges (01, 02, 03) visible anywhere  
❌ Every card has a gradient background  
❌ Icons appear next to text that already explains itself  
❌ Multiple CTAs competing for attention in empty states

---

## 5. ACCESSIBILITY: Touch Targets

### Where to Test
Use browser DevTools to measure button heights:

#### Buttons That MUST Be ≥44px Height
- [ ] "Connect wallet" (top right nav)
- [ ] "Create distribution" (homepage CTA)
- [ ] "View distributions" (homepage CTA)
- [ ] "Sign to decrypt amount" (claim screen)
- [ ] "Claim tokens" (claim screen)
- [ ] "Deploy distribution" (create page)
- [ ] "Encrypt allocations" (create page)
- [ ] All "View contract" / "View token" buttons

### How to Verify
1. Right-click button → Inspect
2. Look for `min-h-[44px]` class or computed height ≥44px
3. On mobile (375px width), tap with thumb — should feel comfortable

### Red Flags
❌ Any button <44px in height  
❌ Buttons too close together (<8px gap) on mobile

---

## 6. KEYBOARD NAVIGATION

### Test Flow
1. **Tab through homepage:**
   - [ ] Logo link → Create link → Distributions link → Connect button → Hero CTAs
   - [ ] Each focused element shows a visible 2px outline

2. **Tab through dashboard:**
   - [ ] Back button → Distribution cards → Expand button
   - [ ] Focus ring visible on all interactive elements

3. **Tab through create page:**
   - [ ] All form inputs reachable
   - [ ] File upload trigger is keyboard-accessible
   - [ ] Focus order is logical (top to bottom)

### How to Verify
1. Click in browser address bar
2. Press Tab repeatedly
3. Every interactive element should:
   - [ ] Receive visible focus (2px outline)
   - [ ] Be reachable in logical order
   - [ ] Be activatable with Enter/Space

### Red Flags
❌ No focus ring visible (outline: none)  
❌ Focus jumps around illogically  
❌ Some buttons unreachable by keyboard

---

## 7. REDUCED MOTION TEST

### How to Enable
**Chrome/Edge:**
1. Open DevTools (F12)
2. Cmd/Ctrl + Shift + P → "Rendering"
3. Check "Emulate CSS prefers-reduced-motion"

**macOS System:**
1. System Preferences → Accessibility → Display
2. Enable "Reduce motion"

**Windows System:**
1. Settings → Accessibility → Visual effects
2. Turn off "Animation effects"

### What to Test
- [ ] Visit claim screen with reduced motion enabled
- [ ] Trigger "Sign to decrypt amount"
- [ ] **Expected**: Instant reveal with 150ms fade (no tumbler effect)
- [ ] **Duration**: Should feel instant (~150ms total)
- [ ] All other page transitions feel instant

### Red Flags
❌ Reveal animation still plays full 600-800ms tumbler effect  
❌ Animations don't respect reduced motion preference

---

## 8. MOBILE TESTING (375px Width)

### How to Test
1. Open browser DevTools (F12)
2. Click device toolbar icon (or Cmd/Ctrl + Shift + M)
3. Select "iPhone SE" (375px width) or manually set 375px

### Critical Flows
#### Homepage
- [ ] Hero headline readable (no line breaks mid-word)
- [ ] CTA buttons stack vertically
- [ ] Feature cards stack in single column
- [ ] Touch targets comfortable for thumb

#### Claim Screen
- [ ] Revealed amount readable (text-4xl = 36px minimum)
- [ ] "Sign to decrypt amount" button full width
- [ ] No horizontal scroll
- [ ] Reveal animation smooth (60fps)

#### Create Screen
- [ ] CSV upload area tall enough (160px)
- [ ] Form inputs don't zoom on focus (16px font minimum)
- [ ] Table scrollable horizontally if needed
- [ ] "Deploy distribution" button full width

### Red Flags
❌ Text too small (<16px)  
❌ Buttons too narrow (<44px)  
❌ Horizontal scroll appears  
❌ Input focus causes iOS zoom (font <16px)

---

## 9. CONTRAST RATIOS

### Already Passing (Monochromatic Design)
The soft periwinkle color system should meet WCAG AA (4.5:1) by default.

### Spot Check These Elements
- [ ] Body text on background (should be 4.5:1+)
- [ ] Muted text on background (should be 3:1+ for non-essential)
- [ ] Button text on primary background (should be 4.5:1+)
- [ ] Revealed amount on glass-card background (should be 4.5:1+)

### Tools to Verify
1. **Browser DevTools:**
   - Inspect element → Styles panel
   - Hover over color → See contrast ratio

2. **WebAIM Contrast Checker:**
   - https://webaim.org/resources/contrastchecker/

### Red Flags
❌ Body text <4.5:1 (WCAG AA fail)  
❌ Interactive text <3:1 (too low)

---

## 10. COPY VOICE: Empty States

### Dashboard Empty State (`/dashboard` when no distributions)
Should say:
```
You haven't created a distribution yet

Start paying people confidentially with FHEVM encryption

[Create distribution]  ← Clear CTA
```

**Should NOT say:**
- "No campaigns yet"
- "No data"
- "Get started!" (vague)

### How to Test
1. Go to `/dashboard`
2. If you have distributions, clear localStorage or use incognito
3. Verify empty state matches requirements above

### Red Flags
❌ Says "No campaigns" instead of "You haven't created a distribution yet"  
❌ No clear CTA button  
❌ Uses crypto-bro language ("gm", "wagmi", excessive emoji)

---

## 11. ERROR MESSAGES

### Where Errors Appear
- CSV upload (invalid format)
- Wallet connection (not connected)
- Deployment (transaction failed)
- Claim (not eligible)

### What Good Errors Look Like
✅ "This wallet isn't eligible for this distribution"  
✅ "Invalid CSV format. Expected columns: address, amount"  
✅ "Connect wallet to continue"  

### What Bad Errors Look Like
❌ "Transaction reverted: 0x4e487b71"  
❌ "Error: undefined"  
❌ "Failed"

### How to Test
1. Try uploading a text file instead of CSV
2. Try interacting without wallet connected
3. Error should be plain language + recovery path

### Red Flags
❌ Hex error codes visible to user  
❌ Generic "Error" without explanation  
❌ No recovery path ("Try again" button, reconnect wallet, etc.)

---

## 12. SELF-CRITIQUE: Side-by-Side Screenshots

### Take These Screenshots
1. **Homepage hero** (desktop)
2. **Dashboard empty state** (desktop)
3. **Claim screen before reveal** (desktop)
4. **Claim screen during reveal** (desktop, mid-animation)
5. **Claim screen after reveal** (desktop)
6. **Create page** (desktop)
7. **Homepage hero** (mobile 375px)
8. **Claim screen after reveal** (mobile 375px)

### Ask Yourself
Looking at these screenshots cold:

1. **Generic crypto dashboard or specific tool?**
   - ✅ Specific: Monospace numbers, "People to pay", reveal animation
   - ❌ Generic: Looks like every other dark-mode dashboard

2. **The reveal: memorable or forgettable?**
   - ✅ Memorable: Tumbler effect, dramatic, unique
   - ❌ Forgettable: Simple fade-in, generic loader

3. **Copy: professional or crypto-bro?**
   - ✅ Professional: "Pay people confidentially", active voice
   - ❌ Crypto-bro: "gm fren", "LFG", excessive emoji

4. **Typography: polished or templated?**
   - ✅ Polished: Monospace numbers, Inter headlines, contrast
   - ❌ Templated: Everything in Inter, no hierarchy

---

## 13. FINAL VERIFICATION

### Build Check
```bash
cd packages/nextjs
npm run build
```
- [ ] Build completes with no errors
- [ ] No TypeScript errors
- [ ] No missing dependencies

### Dev Server Check
```bash
npm run dev
```
- [ ] Server starts at http://localhost:3000
- [ ] All pages load without errors
- [ ] No console errors in browser

### Files Modified
- [ ] `tailwind.config.ts` (monospace font + animations)
- [ ] `components/EncryptedAmountReveal.tsx` (NEW signature component)
- [ ] `components/CampaignDashboard.tsx` (claim flow + reveal)
- [ ] `components/CampaignCreator.tsx` (copy + touch targets)
- [ ] `app/dashboard/page.tsx` (header copy)
- [ ] `app/create/page.tsx` (header copy)
- [ ] `app/page.tsx` (restraint + copy)

---

## 14. KNOWN LIMITATIONS

### Not Implemented (Out of Scope)
- ⚠️ Actual FHEVM decryption (using mock `setTimeout`)
- ⚠️ Sound effects on reveal (needs user permission)
- ⚠️ Haptic feedback on mobile (needs navigator.vibrate)
- ⚠️ Real blockchain integration (using mock contract calls)

### Why These Are OK
This pass focuses on **execution quality** (UX, copy, accessibility), not full backend integration. The reveal animation works with mock data to demonstrate the intended user experience.

---

## SUMMARY CHECKLIST

### Must-Pass Items
- [ ] ✅ Claim reveal animation works (tumbler effect)
- [ ] ✅ All amounts use monospace font
- [ ] ✅ No "campaigns" language (use "distributions")
- [ ] ✅ No "01/02/03" badges on homepage
- [ ] ✅ All buttons ≥44px height
- [ ] ✅ Keyboard navigation with focus rings
- [ ] ✅ Reduced motion fallback works
- [ ] ✅ Mobile 375px width usable
- [ ] ✅ Empty states have clear CTAs
- [ ] ✅ Build passes with no errors

### Nice-to-Have Items
- [ ] 🎯 Sound effect on reveal (optional)
- [ ] 🎯 Haptic feedback on mobile (optional)
- [ ] 🎯 Export "Claim Receipt" PDF (optional)
- [ ] 🎯 Dark/light mode toggle (currently dark-first)

---

## If Something Fails

### Build Errors
1. Check terminal output for specific error
2. Verify all imports exist
3. Run `npm install` to ensure dependencies

### Animation Not Working
1. Check browser console for errors
2. Verify `EncryptedAmountReveal.tsx` imported correctly
3. Test in different browser (Chrome/Safari)

### Copy Issues
1. Search codebase for forbidden terms: "campaign", "recipients", etc.
2. Use Find & Replace to fix remaining instances
3. Verify changes in browser (hard refresh: Cmd/Ctrl + Shift + R)

### Accessibility Failures
1. Install aXe DevTools browser extension
2. Run audit on each page
3. Fix issues flagged as critical

---

**Ready to review:** `http://localhost:3000`

**The ONE moment to test:** Dashboard → Select distribution → Sign to decrypt → **Watch the reveal** ⭐

**Documentation:**
- `UX_EXECUTION_SUMMARY.md` - Full implementation details
- `SIGNATURE_MOMENT_GUIDE.md` - Deep dive on reveal animation
- `REVIEW_CHECKLIST.md` - This file
