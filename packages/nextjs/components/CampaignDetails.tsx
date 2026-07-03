'use client';

import { useAccount } from 'wagmi';
import { ExternalLink, Users, CheckCircle2 } from 'lucide-react';
import { useShieldPayDistribution } from '@/hooks/useContracts';
import { ClaimFlow } from '@/components/ClaimFlow';
import { Button } from '@/components/ui/button';
import { formatAddress } from '@/lib/utils';

// ── Props ────────────────────────────────────────────────────────────────────

interface CampaignDetailsProps {
  distributionAddress: `0x${string}`;
  onCollapse: () => void;
}

// ── Component ────────────────────────────────────────────────────────────────

/**
 * CampaignDetails
 *
 * Expanded panel rendered inside DistributionCard.
 *
 * - Creator branch: shows contract address, recipient count, and a finalize
 *   button (if not yet finalized) or a finalized confirmation badge.
 * - Recipient branch: renders the full ClaimFlow sequence.
 *
 * Creator is identified by comparing the connected wallet address to the
 * distribution `owner` field (case-insensitive).
 *
 * Validates: Design doc — Dashboard Page / CampaignDetails section
 */
export function CampaignDetails({ distributionAddress, onCollapse }: CampaignDetailsProps) {
  // ── Wallet ─────────────────────────────────────────────────────────────────
  const { address, isConnected } = useAccount();

  // ── Distribution data ──────────────────────────────────────────────────────
  const {
    owner,
    finalized,
    recipientCount,
    token: _token,
    campaignName: _campaignName,
    isEligible,
    hasClaimed,
    claim,
    finalize,
    isPending,
    isConfirmed,
  } = useShieldPayDistribution(distributionAddress);

  // ── Creator detection ──────────────────────────────────────────────────────
  const isCreator =
    isConnected &&
    !!address &&
    !!owner &&
    address.toLowerCase() === owner.toLowerCase();

  // ── Creator branch ─────────────────────────────────────────────────────────
  if (isCreator) {
    return (
      <div className="space-y-4 text-sm">
        {/* Contract address */}
        <div className="flex justify-between">
          <span className="text-muted-foreground">Contract</span>
          <a
            href={`https://sepolia.etherscan.io/address/${distributionAddress}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-foreground hover:text-primary flex items-center gap-1"
          >
            {formatAddress(distributionAddress)}
            <ExternalLink size={12} />
          </a>
        </div>

        {/* Recipient count */}
        <div className="flex justify-between">
          <span className="text-muted-foreground flex items-center gap-1.5">
            <Users size={14} aria-hidden="true" />
            Recipients
          </span>
          <span className="font-mono">{recipientCount?.toString() ?? '—'}</span>
        </div>

        {/* Finalize button or finalized badge */}
        {!finalized && (
          <Button
            onClick={() => finalize()}
            loading={isPending}
            disabled={isPending}
            className="w-full"
          >
            Finalize Distribution
          </Button>
        )}

        {finalized && (
          <div
            className="flex items-center gap-2 text-sm"
            style={{ color: 'var(--success)' }}
          >
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>Distribution finalized</span>
          </div>
        )}
      </div>
    );
  }

  // ── Recipient branch ───────────────────────────────────────────────────────
  return (
    <ClaimFlow
      distributionAddress={distributionAddress}
      isEligible={isEligible}
      hasClaimed={hasClaimed}
      finalized={finalized}
      // Placeholder — the real amount surfaces via FHEVM gateway decryption
      // inside ClaimFlow's sign-to-decrypt flow.
      formattedAmount="—"
      tokenSymbol="TOKEN"
      onClaim={() => claim()}
      onDone={onCollapse}
      isPending={isPending}
      isConfirmed={isConfirmed}
    />
  );
}

export default CampaignDetails;
