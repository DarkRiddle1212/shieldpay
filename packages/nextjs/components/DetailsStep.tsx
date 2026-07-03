'use client';

import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { isValidEthereumAddress } from '@/lib/utils';
import { useShieldPayTestToken } from '@/hooks/useContracts';

// ─── Props ────────────────────────────────────────────────────────────────────

interface DetailsStepProps {
  campaignName: string;
  tokenAddress: string;
  onNameChange: (name: string) => void;
  onTokenAddressChange: (address: string) => void;
  onContinue: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * DetailsStep — first wizard step.
 *
 * Requirements validated: 8.1–8.6
 *   8.1  Distribution Name input with visible label
 *   8.2  Token Contract Address input with visible label, font-mono
 *   8.3  "Use test token" inline button
 *   8.4  Token confirmation text when valid address + token loaded
 *   8.5  Inline validation error "Invalid Ethereum address" with role="alert"
 *   8.6  "Continue" disabled when name empty OR address non-empty but invalid
 */
export function DetailsStep({
  campaignName,
  tokenAddress,
  onNameChange,
  onTokenAddressChange,
  onContinue,
}: DetailsStepProps) {
  // Resolve test token info from the contract hook
  const {
    tokenAddress: testTokenAddress,
    name: tokenName,
    symbol: tokenSymbol,
  } = useShieldPayTestToken();

  // ── Derived state ──────────────────────────────────────────────────────────

  /** True when the current token address is syntactically valid */
  const addressIsValid = isValidEthereumAddress(tokenAddress);

  /** Show inline error: non-empty address that is NOT valid */
  const showAddressError = tokenAddress.length > 0 && !addressIsValid;

  /** Show token confirmation: valid address AND token metadata available */
  const showTokenConfirmation = addressIsValid && !!tokenName;

  /** "Continue" is disabled when name is blank OR address is non-empty & invalid */
  const continueDisabled =
    !campaignName.trim() || (tokenAddress.length > 0 && !addressIsValid);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleUseTestToken = () => {
    onTokenAddressChange(testTokenAddress);
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="glass-card rounded-xl p-6 space-y-6"
    >
      {/* Step heading */}
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-foreground">Distribution Details</h2>
        <p className="text-sm text-muted-foreground">Set the name and token for your distribution.</p>
      </div>

      {/* Divider */}
      <div className="h-px bg-border/40" />

      {/* ── Distribution Name ────────────────────────────────────────────── */}
      <div className="space-y-2">
        {/* Req 8.1 — visible label */}
        <Label htmlFor="distribution-name">Distribution Name</Label>

        {/* Req 8.1 — min-height 44px is provided by the Input primitive */}
        <Input
          id="distribution-name"
          placeholder="Q4 2024 Contributor Rewards"
          value={campaignName}
          onChange={(e) => onNameChange(e.target.value)}
          className="min-h-[44px]"
        />
      </div>

      {/* ── Token Contract Address ───────────────────────────────────────── */}
      <div className="space-y-2">
        {/* Req 8.2 + 8.3 — label row with inline "Use test token" button */}
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="token-address">Token Contract Address</Label>

          {/* Req 8.3 — ghost/sm inline button that auto-fills the test token */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleUseTestToken}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            Use test token
          </Button>
        </div>

        {/* Req 8.2 — font-mono; Req 8.5 — aria-describedby always set */}
        <Input
          id="token-address"
          placeholder="0x…"
          value={tokenAddress}
          onChange={(e) => onTokenAddressChange(e.target.value)}
          className="min-h-[44px] font-mono"
          aria-describedby="token-address-error"
          aria-invalid={showAddressError ? true : undefined}
          spellCheck={false}
          autoComplete="off"
        />

        {/* Req 8.5 — inline validation error */}
        {showAddressError && (
          <div
            id="token-address-error"
            role="alert"
            className="text-destructive text-sm mt-1"
          >
            Invalid Ethereum address
          </div>
        )}

        {/* Req 8.4 — token confirmation text */}
        {showTokenConfirmation && (
          <p
            className="text-sm mt-1 flex items-center gap-1.5"
            style={{ color: 'hsl(142,76%,50%)' }}
          >
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{ background: 'hsl(142,76%,50%)' }}
              aria-hidden="true"
            />
            {tokenName} ({tokenSymbol})
          </p>
        )}
      </div>

      {/* ── Continue button ──────────────────────────────────────────────── */}
      {/* Req 8.6 — disabled when name empty OR address non-empty but invalid */}
      <Button
        type="button"
        className="w-full"
        size="lg"
        onClick={onContinue}
        disabled={continueDisabled}
      >
        Continue
      </Button>
    </motion.div>
  );
}
