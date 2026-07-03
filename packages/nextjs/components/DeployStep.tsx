'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, ExternalLink, Rocket, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { formatAddress, formatAmount } from '@/lib/utils';

// Block explorer base URLs (Sepolia testnet)
const TX_EXPLORER_BASE = 'https://sepolia.etherscan.io/tx/';
const ADDRESS_EXPLORER_BASE = 'https://sepolia.etherscan.io/address/';

interface DeployStepProps {
  campaignName: string;
  tokenAddress: string;
  recipientCount: number;
  totalAllocation: number;
  tokenSymbol: string;
  deployHash: `0x${string}` | null;
  deployedAddress: `0x${string}` | null;
  isPending: boolean;       // wallet confirmation awaited
  isConfirming: boolean;    // tx submitted, awaiting block confirmation
  isConfirmed: boolean;     // tx confirmed on-chain
  error: string | null;
  onDeploy: () => void;
  onStartOver: () => void;
  onCreateAnother: () => void;
}

export default function DeployStep({
  campaignName,
  tokenAddress,
  recipientCount,
  totalAllocation,
  tokenSymbol,
  deployHash,
  deployedAddress,
  isPending,
  isConfirming,
  isConfirmed,
  error,
  onDeploy,
  onStartOver,
  onCreateAnother,
}: DeployStepProps) {
  // Determine button state (in priority order)
  const buttonLoading = isPending || isConfirming;
  const buttonDisabled = isPending || isConfirming || isConfirmed;
  const buttonText = isPending
    ? 'Waiting for wallet…'
    : isConfirming
    ? 'Deploying…'
    : 'Deploy distribution';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="glass-card rounded-xl p-6 flex flex-col gap-6 w-full"
    >
      {/* Step heading */}
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-foreground">Deploy Distribution</h2>
        <p className="text-sm text-muted-foreground">Review the summary and deploy your encrypted distribution contract.</p>
        <div className="pt-4 h-px bg-border/40" />
      </div>

      {/* ── Summary card (always visible) ─────────────────────────── */}
      <div className="rounded-xl p-5 space-y-3" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
        <dl className="space-y-2.5 text-sm">
          {/* Distribution name */}
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Distribution name</dt>
            <dd className="font-medium text-foreground text-right truncate max-w-[60%]">
              {campaignName}
            </dd>
          </div>

          {/* Token address */}
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Token address</dt>
            <dd className="font-mono text-foreground text-right">
              {formatAddress(tokenAddress)}
            </dd>
          </div>

          {/* Recipient count */}
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Recipients</dt>
            <dd className="font-mono font-medium text-foreground text-right">
              {recipientCount.toLocaleString()}
            </dd>
          </div>

          {/* Total allocation */}
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Total allocation</dt>
            <dd className="font-mono font-medium text-foreground text-right">
              {formatAmount(String(totalAllocation))}{' '}
              <span className="text-muted-foreground">{tokenSymbol}</span>
            </dd>
          </div>
        </dl>
      </div>

      {/* ── Confirmed state: full-width success panel ──────────────── */}
      {isConfirmed && deployedAddress ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="rounded-xl p-6 text-center space-y-4 w-full"
          style={{
            background: 'color-mix(in srgb, var(--success) 8%, transparent)',
            border: '1px solid color-mix(in srgb, var(--success) 25%, transparent)',
          }}
        >
          <CheckCircle2
            className="text-[hsl(142,76%,36%)] mx-auto"
            size={48}
            strokeWidth={1.5}
            aria-hidden="true"
          />

          <div className="space-y-1">
            <h3 className="text-xl font-semibold text-foreground">
              Distribution deployed!
            </h3>
            <p className="text-sm text-muted-foreground">
              Your distribution is live on Sepolia.
            </p>
          </div>

          {/* Contract address */}
          <div className="flex flex-col items-center gap-1">
            <span className="text-xs text-muted-foreground uppercase tracking-wide">
              Contract address
            </span>
            <a
              href={`${ADDRESS_EXPLORER_BASE}${deployedAddress}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-sm text-foreground hover:text-primary transition-colors inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              aria-label={`View contract ${deployedAddress} on block explorer`}
            >
              {formatAddress(deployedAddress)}
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
            <Link href="/dashboard">
              <Button size="xl" className="w-full sm:w-auto">
                <Rocket size={18} aria-hidden="true" />
                View in Dashboard
              </Button>
            </Link>
            <Button
              variant="outline"
              size="xl"
              onClick={onCreateAnother}
              className="w-full sm:w-auto"
            >
              Create another
            </Button>
          </div>
        </motion.div>
      ) : (
        /* ── Pre-confirmation: error + deploy button ─────────────── */
        <div className="flex flex-col gap-4">
          {/* Error message (shown when error !== null and not confirmed) */}
          {error !== null && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 flex items-start gap-3"
            >
              <AlertCircle
                className="text-destructive mt-0.5 shrink-0"
                size={18}
                aria-hidden="true"
              />
              <div className="text-sm">
                <p className="font-medium text-destructive">Deployment failed</p>
                <p className="text-destructive/80 mt-0.5">{error}</p>
              </div>
            </motion.div>
          )}

          {/* Deploy button */}
          <Button
            size="xl"
            className="w-full min-h-[52px]"
            disabled={buttonDisabled}
            loading={buttonLoading}
            onClick={onDeploy}
            aria-busy={buttonLoading}
          >
            {!buttonLoading && <Rocket size={18} aria-hidden="true" />}
            {buttonText}
          </Button>

          {/* TX hash link (shown while confirming) */}
          {isConfirming && deployHash && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="text-center"
            >
              <a
                href={`${TX_EXPLORER_BASE}${deployHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                aria-label={`View transaction ${deployHash} on block explorer`}
              >
                <span className="font-mono">{formatAddress(deployHash)}</span>
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            </motion.div>
          )}
        </div>
      )}

      {/* ── "Start over" — always visible at bottom ───────────────── */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onStartOver}
          className="text-sm text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring min-h-[44px] flex items-center"
        >
          Start over
        </button>
      </div>
    </motion.div>
  );
}
