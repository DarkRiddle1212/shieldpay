# ShieldPay - Final Architecture Document

## ✅ All Clarifications Confirmed

### 1. CSV Encryption Flow
**Confirmed**: Client-side per-recipient encryption with input proofs.
- Each amount encrypted in browser using `@zama-fhe/sdk`
- `inputProof` generated client-side
- Submitted via `addRecipientsBatch()`
- No server, no plaintext leaves browser

### 2. Auditor Decrypt Method
**Confirmed**: Reencrypt-to-auditor (NOT public decrypt)
- Function renamed: `requestAuditReencrypt(recipient)`
- Returns `euint64` with ACL permission for auditor
- Auditor signs EIP-712 → reencrypts → decrypts locally
- Privacy preserved (only auditor can see)

### 3. Merkle Tree
**Confirmed**: NO Merkle tree
- Remove `merkleRoot` from `deployDistribution()`
- Use direct mapping: `address => euint64`
- Gas efficiency NOT priority (correctness + UX are)

### 4. Token Source
**Confirmed**: Build mock ERC-7984 wrapper
- Name: `ShieldPayTestToken.sol`
- Wraps simple ERC-20 mock
- Implements `IERC7984` interface
- Public `mint()` for testnet demo
- Deploy on Sepolia with main contracts

### 5. My Distributions Discovery
**Confirmed**: localStorage + on-chain events
- **Recipients**: Store campaign address in localStorage on claim/visit
- **Creators**: Query `DistributionCreated` events via wagmi
- No indexer, no backend, no subgraph

---

## Updated Smart Contract Interfaces

### ShieldPayFactory.sol

```solidity
interface IShieldPayFactory {
    event DistributionCreated(
        address indexed creator,
        address indexed distributionAddress,
        address indexed token,
        string campaignName,
        uint256 timestamp
    );

    function deployDistribution(
        address tokenAddress,
        string memory campaignName
    ) external returns (address);

    function getAllDistributions() external view returns (address[] memory);
    
    function getDistributionsByCreator(address creator) 
        external view returns (address[] memory);
    
    function getDistributionCount() external view returns (uint256);
    
    function isDistribution(address addr) external view returns (bool);
}
```

### ShieldPayDistribution.sol

```solidity
interface IShieldPayDistribution {
    event RecipientAdded(address indexed recipient, uint256 timestamp);
    event DistributionFinalized(uint256 timestamp);
    event Claimed(address indexed recipient, uint256 timestamp);
    event AuditorSet(address indexed auditor, uint256 timestamp);
    event AuditRequested(address indexed auditor, address indexed recipient, uint256 timestamp);

    // === Admin Functions ===
    function addRecipient(
        address recipient,
        externalEuint64 encryptedAmount,
        bytes calldata inputProof
    ) external;

    function addRecipientsBatch(
        address[] calldata recipients,
        externalEuint64[] calldata encryptedAmounts,
        bytes[] calldata inputProofs
    ) external;

    function finalizeDistribution() external;
    function setAuditor(address auditor) external;

    // === Recipient Functions ===
    function claim() external;
    function viewMyAllocation() external view returns (euint64);
    function getClaimStatus(address recipient) external view returns (bool);

    // === Auditor Functions ===
    function requestAuditReencrypt(address recipient) external view returns (euint64);

    // === View Functions ===
    function getCampaignInfo() external view returns (
        string memory name, address token, address creator, address auditor,
        uint256 totalRecipients, uint256 claimedCount, bool isFinalized, uint256 createdAt
    );

    function isRecipient(address addr) external view returns (bool);
    function getRecipients() external view returns (address[] memory);
}
```

---

## Implementation Phases (Approved)

### Phase 1: Smart Contracts
1. `ShieldPayDistribution.sol`
2. `ShieldPayFactory.sol`
3. `ShieldPayTestToken.sol` (mock ERC-7984 wrapper)
4. Foundry tests (unit + integration)
5. Deploy to local Anvil


### Phase 2: Frontend Foundation
1. Next.js project structure
2. wagmi + RainbowKit + FHEVM SDK
3. Generate ABIs and TypeScript types
4. Core hooks (`useShieldPayFactory`, `useShieldPayDistribution`)

### Phase 3: Create Flow
1. TokenSelector component
2. CSVUploader + parser
3. RecipientTable preview
4. DeployButton with encryption logic
5. Test full create flow end-to-end

### Phase 4: Claim Flow ⭐
1. CampaignInfo display
2. ClaimButton with transaction handling
3. RevealAmountButton with EIP-712 reencryption
4. **AmountRevealAnimation** (THE WINNING MOMENT)
5. Test full claim + reveal flow

### Phase 5: Admin & Misc
1. Admin Dashboard
2. My Distributions page
3. Landing Page
4. Auditor feature
5. Polish animations and UX

### Phase 6: Testing & Deployment
1. Deploy to Sepolia testnet
2. Full end-to-end testing
3. Record 3-minute demo video
4. Write documentation
5. Submit to Zama bounty

---

## Critical UX Requirements (from SKILL.md)


### Accessibility (CRITICAL for Bounty)
- ✅ 4.5:1 contrast ratio minimum
- ✅ Touch targets ≥44×44px
- ✅ Visible focus indicators (2-4px)
- ✅ Keyboard navigation support
- ✅ Screen reader labels (aria-label, alt text)
- ✅ Respect `prefers-reduced-motion`

### Loading States (Gateway Decryption)
- ✅ Skeleton for >300ms operations
- ✅ "Decrypting your allocation..." message
- ✅ Timeout feedback after 5s
- ✅ Cache decrypted results in localStorage

### EIP-712 Signatures
- ✅ Clear explanation before request
- ✅ "No transaction cost" message
- ✅ Trust signals (shield icon)
- ❌ Never "Sign to continue" (too vague)

### Animations (Framer Motion)
- ✅ 150-300ms duration for micro-interactions
- ✅ Transform/opacity only (performance)
- ✅ Reduced-motion support
- ✅ Exit animations 60-70% of enter duration

### Icons & Visuals
- ✅ Lucide React icons only
- ❌ **NO EMOJIS as icons**

---

## Design System (Dark Mode Primary)


### Colors
```typescript
const colors = {
  primary: 'hsl(262, 83%, 58%)',    // Deep purple (trust)
  secondary: 'hsl(200, 98%, 39%)',  // Cyan (crypto)
  success: 'hsl(142, 76%, 36%)',    // Green
  error: 'hsl(0, 84%, 60%)',        // Red
  background: 'hsl(224, 71%, 4%)',  // Deep dark
  foreground: 'hsl(213, 31%, 91%)', // Light text
};
```

### Typography
- Font: Inter or Manrope
- Base: 16px (minimum on mobile)
- Scale: 12/14/16/18/24/32/48
- Line height: 1.5-1.75

### Spacing
- Scale: 4px/8px increments
- Touch spacing: ≥8px between targets
- Touch targets: ≥44×44px

### Animation Timing
```typescript
const animation = {
  fast: '150ms',
  base: '200ms',
  slow: '300ms',
  easing: {
    enter: 'ease-out',
    exit: 'ease-in',
  },
};
```

---

## Key Differentiators for Judges


1. **⭐ Vault Unlock Reveal Animation**
   - The "screenshot moment" judges will remember
   - Framer Motion spring physics
   - Countdown → Blur reveal → Number count-up → Confetti
   - Must feel premium and exciting

2. **🔒 Compliance/Auditor Feature**
   - `requestAuditReencrypt()` for selective disclosure
   - Clearly explained in UI as "Compliance Mode"
   - Shows enterprise-level thinking

3. **📊 CSV Upload Flow**
   - Real-world UX (not just manual entry)
   - Drag-drop + validation + preview
   - Batch encryption with progress indicators
   - Makes it feel like production software

4. **📚 Educational Explanations**
   - Every EIP-712 signature has context
   - Trust signals on every sensitive action
   - Clear "Why am I signing this?" copy
   - Most FHE apps confuse users — we don't

---

## Out of Scope (Confirmed)

- ❌ Vesting / streaming / time-locked distributions
- ❌ Multi-token per campaign
- ❌ Mobile app (web only)
- ❌ Backend server (pure on-chain + client-side)
- ❌ Email/Discord notifications

---

## Ready to Begin Phase 1: Smart Contracts

### Before Writing First Line:
- ✅ Read `.kiro/skills/ui-ux-pro-max/SKILL.md` (completed)
- ✅ Design system internalized
- ✅ Function names chosen for UI clarity
- ✅ Event names chosen for frontend consumption

### Next Steps:
1. Create project folder structure
2. Initialize Foundry project
3. Install dependencies (forge-std, fhevm-solidity, openzeppelin-confidential-contracts)
4. Write `ShieldPayDistribution.sol`
5. Write `ShieldPayFactory.sol`
6. Write `ShieldPayTestToken.sol`
7. Write comprehensive tests

**Status**: Architecture finalized. Awaiting go-ahead for Phase 1 implementation. 🚀
