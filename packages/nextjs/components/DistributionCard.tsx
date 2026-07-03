'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, ChevronDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useShieldPayDistribution } from '@/hooks/useContracts';
import { CampaignDetails } from '@/components/CampaignDetails';
import { cn, formatAddress } from '@/lib/utils';
import type { DistributionStatus } from '@/lib/contracts/types';

// ── Pure function ─────────────────────────────────────────────────────────────

/**
 * Returns the lifecycle status of a distribution based on on-chain state.
 *
 * - `'claimable'` when the distribution is finalized
 * - `'active'`    when not finalized but at least one recipient has been added
 * - `'draft'`     when not finalized and no recipients yet
 *
 * Validates: Requirements 16.1–16.7 (Property 6)
 */
export function getDistributionStatus(
  finalized: boolean,
  recipientCount: bigint,
): DistributionStatus {
  if (finalized) return 'claimable';
  if (recipientCount > 0n) return 'active';
  return 'draft';
}

// ── Status badge ──────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: DistributionStatus }) {
  if (status === 'claimable') {
    return <Badge variant="success">Claimable</Badge>;
  }
  if (status === 'active') {
    return (
      <Badge className="bg-secondary/20 text-secondary border-transparent">
        Active
      </Badge>
    );
  }
  // draft
  return <Badge variant="outline">Draft</Badge>;
}

// ── Props ─────────────────────────────────────────────────────────────────────

interface DistributionCardProps {
  distributionAddress: `0x${string}`;
  isSelected: boolean;
  onSelect: (address: `0x${string}` | null) => void;
  index: number;
}

// ── Component ─────────────────────────────────────────────────────────────────

/**
 * DistributionCard
 *
 * Displays a single distribution with its name, truncated contract address,
 * status badge, and a three-column stats row. Expands / collapses a details
 * panel via AnimatePresence when selected.
 *
 * Validates: Requirements 16.1–16.7
 */
export function DistributionCard({
  distributionAddress,
  isSelected,
  onSelect,
  index,
}: DistributionCardProps) {
  const [copied, setCopied] = useState(false);

  const { campaignName, token, finalized, recipientCount } =
    useShieldPayDistribution(distributionAddress);

  // Derive status from on-chain data, falling back to safe defaults
  const status = getDistributionStatus(
    finalized ?? false,
    recipientCount ?? 0n,
  );

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleToggle = () => {
    onSelect(isSelected ? null : distributionAddress);
  };

  const handleCopy = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    navigator.clipboard.writeText(distributionAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut', delay: index * 0.08 }}
      className={cn(
        'glass-card rounded-xl p-5 cursor-pointer transition-colors',
        isSelected && 'border-l-4 border-l-primary',
      )}
      onClick={handleToggle}
      role="button"
      tabIndex={0}
      aria-expanded={isSelected}
      aria-label={`${campaignName ?? formatAddress(distributionAddress)} — ${status} distribution. ${isSelected ? 'Click to collapse' : 'Click to expand'}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleToggle();
        }
      }}
    >
      {/* ── Top row: name + status badge ─────────────────────────────────── */}
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-foreground leading-snug">
          {campaignName ?? formatAddress(distributionAddress)}
        </h3>

        <div className="flex items-center gap-2 shrink-0">
          <StatusBadge status={status} />
          <motion.span
            animate={{ rotate: isSelected ? 180 : 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="text-muted-foreground"
            aria-hidden="true"
          >
            <ChevronDown className="size-4" />
          </motion.span>
        </div>
      </div>

      {/* ── Contract address row ──────────────────────────────────────────── */}
      <div className="mt-1 flex items-center gap-1.5">
        <span className="font-mono text-sm text-muted-foreground">
          {formatAddress(distributionAddress)}
        </span>
        <button
          type="button"
          aria-label="Copy contract address"
          onClick={handleCopy}
          className="inline-flex items-center justify-center size-6 rounded text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {copied ? (
            <Check className="size-3.5" aria-hidden="true" />
          ) : (
            <Copy className="size-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* ── Stats row: 3 cols → 2 cols ≤480px → 1 col ≤360px ────────────── */}
      <div className="grid grid-cols-3 max-[480px]:grid-cols-2 max-[360px]:grid-cols-1 gap-3 mt-3">
        {/* Recipients */}
        <div>
          <p className="text-xs text-muted-foreground">Recipients</p>
          <p className="text-sm font-mono font-medium text-foreground">
            {recipientCount !== undefined ? recipientCount.toString() : '—'}
          </p>
        </div>

        {/* Token */}
        <div>
          <p className="text-xs text-muted-foreground">Token</p>
          <p className="text-sm font-mono font-medium text-foreground">
            {token ? formatAddress(token) : '—'}
          </p>
        </div>

        {/* Status */}
        <div>
          <p className="text-xs text-muted-foreground">Status</p>
          <p className="text-sm font-mono font-medium text-foreground capitalize">
            {status}
          </p>
        </div>
      </div>

      {/* ── Expandable details panel ──────────────────────────────────────── */}
      <AnimatePresence>
        {isSelected && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="pt-4 mt-4 border-t border-border/40">
              <CampaignDetails
                distributionAddress={distributionAddress}
                onCollapse={() => onSelect(null)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default DistributionCard;
