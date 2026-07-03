'use client';

import { useState, useRef, useCallback } from 'react';
import { useSignMessage } from 'wagmi';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Shield, CheckCircle2, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { EncryptedAmountReveal } from '@/components/EncryptedAmountReveal';
import { Button } from '@/components/ui/button';

// ── Props ────────────────────────────────────────────────────────────────────

interface ClaimFlowProps {
  distributionAddress: `0x${string}`;
  isEligible: boolean | null | undefined;
  hasClaimed: boolean | undefined;
  finalized: boolean | undefined;
  formattedAmount: string;   // pre-formatted, e.g. "1,234"
  tokenSymbol: string;
  onClaim: () => void;
  onDone: () => void;        // collapses card
  isPending: boolean;        // claim tx pending
  isConfirmed: boolean;      // claim tx confirmed
}

// ── Component ────────────────────────────────────────────────────────────────

/**
 * ClaimFlow
 *
 * Orchestrates the full recipient claim experience:
 *   1. Branch on eligibility / claim / finalization status
 *   2. Sign-to-decrypt → gateway processing → amount reveal
 *   3. Claim transaction → success panel
 *
 * Validates: Requirements 17.1–17.10
 */
export function ClaimFlow({
  distributionAddress: _distributionAddress,
  isEligible,
  hasClaimed,
  finalized,
  formattedAmount,
  tokenSymbol,
  onClaim,
  onDone,
  isPending,
  isConfirmed,
}: ClaimFlowProps) {
  // ── Flow state ─────────────────────────────────────────────────────────────
  const [signaturePending, setSignaturePending] = useState(false);
  const [gatewayProcessing, setGatewayProcessing] = useState(false);
  const [gatewayTimeout, setGatewayTimeout] = useState(false);
  const [decryptedAmount, setDecryptedAmount] = useState<string | null>(null);
  const [isRevealing, setIsRevealing] = useState(false);
  const [revealComplete, setRevealComplete] = useState(false);

  // Ref to the gateway success timer so we can cancel it if timeout fires first
  const gatewayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timeoutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearGatewayTimers = useCallback(() => {
    if (gatewayTimerRef.current) {
      clearTimeout(gatewayTimerRef.current);
      gatewayTimerRef.current = null;
    }
    if (timeoutTimerRef.current) {
      clearTimeout(timeoutTimerRef.current);
      timeoutTimerRef.current = null;
    }
  }, []);

  const { signMessageAsync } = useSignMessage();

  // ── Sign-to-decrypt handler ────────────────────────────────────────────────
  const handleSignToDecrypt = async () => {
    setSignaturePending(true);
    setGatewayTimeout(false);

    try {
      await signMessageAsync({ message: 'Decrypt my ShieldPay allocation' });

      setSignaturePending(false);
      setGatewayProcessing(true);

      // Gateway success: resolves after 3 seconds
      gatewayTimerRef.current = setTimeout(() => {
        clearTimeout(timeoutTimerRef.current!);
        timeoutTimerRef.current = null;
        setGatewayProcessing(false);
        setDecryptedAmount(formattedAmount);
        setIsRevealing(true);
      }, 3000);

      // Timeout guard: fires at 8s if gateway hasn't resolved
      timeoutTimerRef.current = setTimeout(() => {
        clearTimeout(gatewayTimerRef.current!);
        gatewayTimerRef.current = null;
        setGatewayProcessing(false);
        setGatewayTimeout(true);
      }, 8000);
    } catch {
      // User rejected or error — reset signature pending
      setSignaturePending(false);
    }
  };

  // ── Try-again handler (gateway timeout recovery) ───────────────────────────
  const handleTryAgain = () => {
    clearGatewayTimers();
    setGatewayTimeout(false);
    setSignaturePending(false);
    setGatewayProcessing(false);
    setDecryptedAmount(null);
    setIsRevealing(false);
    setRevealComplete(false);
  };

  // ── Branch: loading ────────────────────────────────────────────────────────
  if (isEligible === null || isEligible === undefined) {
    return (
      <div
        className="flex items-center gap-3 py-4 text-muted-foreground"
        aria-busy="true"
        aria-live="polite"
        aria-atomic="true"
      >
        <Loader2 className="size-5 animate-spin shrink-0" aria-hidden="true" />
        <span className="text-sm">Checking eligibility…</span>
      </div>
    );
  }

  // ── Branch: not eligible ───────────────────────────────────────────────────
  if (isEligible === false) {
    return (
      <div className="flex items-center gap-3 py-4 text-muted-foreground">
        <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
        <span className="text-sm">You are not eligible to claim from this distribution.</span>
      </div>
    );
  }

  // ── Branch: already claimed ────────────────────────────────────────────────
  if (hasClaimed === true) {
    return (
      <div className="flex items-center gap-3 py-4" style={{ color: 'var(--success)' }}>
        <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
        <span className="text-sm font-medium">You have already claimed your allocation.</span>
      </div>
    );
  }

  // ── Branch: not yet finalized ──────────────────────────────────────────────
  if (!finalized) {
    return (
      <div className="flex items-center gap-3 py-4 text-muted-foreground">
        <Clock className="size-5 shrink-0" aria-hidden="true" />
        <span className="text-sm">Claiming is not yet enabled. The distributor must finalize first.</span>
      </div>
    );
  }

  // ── Full claim flow ────────────────────────────────────────────────────────

  // Success panel (isConfirmed after claim tx)
  if (isConfirmed) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="glass-card rounded-xl p-5 flex flex-col items-center gap-4 text-center"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        <div
          className="flex size-14 items-center justify-center rounded-full"
          style={{ background: 'color-mix(in srgb, var(--success) 15%, transparent)' }}
        >
          <CheckCircle2
            className="size-7"
            style={{ color: 'var(--success)' }}
            aria-hidden="true"
          />
        </div>
        <div>
          <p className="text-lg font-semibold text-foreground">
            {decryptedAmount ?? formattedAmount} {tokenSymbol}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">Successfully claimed!</p>
        </div>
        <Button size="xl" onClick={onDone} className="w-full sm:w-auto min-h-[52px]">
          Done
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="glass-card rounded-xl p-5 flex flex-col gap-5">
      {/* Label */}
      <p className="text-sm font-medium text-muted-foreground tracking-wide uppercase">
        Your allocation
      </p>

      {/* Amount reveal */}
      <EncryptedAmountReveal
        amount={decryptedAmount ?? formattedAmount}
        symbol={tokenSymbol}
        isRevealing={isRevealing}
        onRevealComplete={() => setRevealComplete(true)}
      />

      {/* Gateway processing state */}
      <AnimatePresence>
        {gatewayProcessing && (
          <motion.div
            key="gateway-processing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-3 text-muted-foreground"
            aria-busy="true"
            aria-live="polite"
            aria-atomic="true"
          >
            <motion.div
              animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Shield className="size-5 shrink-0 text-primary" aria-hidden="true" />
            </motion.div>
            <span className="text-sm">Decrypting your allocation… (1–3 seconds)</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gateway timeout state */}
      <AnimatePresence>
        {gatewayTimeout && (
          <motion.div
            key="gateway-timeout"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-3"
            role="alert"
          >
            <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--destructive)' }}>
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              <span>Decryption is taking longer than expected.</span>
            </div>
            <Button
              variant="outline"
              size="default"
              onClick={handleTryAgain}
              className="w-full sm:w-auto"
            >
              Try again
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary action area */}
      {!gatewayProcessing && !gatewayTimeout && (
        <div className="flex flex-col gap-3">
          {/* Before reveal: sign-to-decrypt button */}
          {!revealComplete && (
            <Button
              size="xl"
              disabled={signaturePending}
              loading={signaturePending}
              onClick={handleSignToDecrypt}
              className="w-full min-h-[52px]"
              aria-label={signaturePending ? 'Waiting for signature' : 'Sign to decrypt amount'}
            >
              {signaturePending ? (
                <>Waiting for signature…</>
              ) : (
                <>
                  <Lock className="size-4" aria-hidden="true" />
                  Sign to decrypt amount
                </>
              )}
            </Button>
          )}

          {/* After reveal: claim tokens button (fades in) */}
          <AnimatePresence>
            {revealComplete && (
              <motion.div
                key="claim-button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                <Button
                  size="xl"
                  disabled={isPending}
                  loading={isPending}
                  onClick={onClaim}
                  className="w-full min-h-[52px]"
                  aria-label={isPending ? 'Claiming tokens' : 'Claim tokens'}
                >
                  {isPending ? 'Claiming…' : 'Claim tokens'}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Disclaimer */}
      {!gatewayProcessing && !gatewayTimeout && !revealComplete && (
        <p className="text-xs text-muted-foreground leading-relaxed">
          Signing a message proves you own this wallet. It does not cost gas and will not send a
          transaction. Your allocation amount is privately encrypted using FHEVM and is only
          readable by you.
        </p>
      )}
    </div>
  );
}
