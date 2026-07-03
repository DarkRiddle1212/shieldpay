'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAccount } from 'wagmi';
import Link from 'next/link';
import { useShieldPayFactory } from '@/hooks/useContracts';
import { DistributionCard } from '@/components/DistributionCard';
import { SkeletonCard } from '@/components/SkeletonCard';
import EmptyState from '@/components/EmptyState';
import { Button } from '@/components/ui/button';
import { formatAddress } from '@/lib/utils';

// Validates: Requirements 13.1–13.5, 14, 15, 16

/**
 * CampaignDashboard
 *
 * Displays the user's distributions with four content states:
 *   1. Loading  — 3 × SkeletonCard while `distributionsLoading === true`
 *   2. No wallet — EmptyState variant="no-wallet"
 *   3. Wallet + no distributions — EmptyState variant="no-distributions"
 *   4. Distributions present — DistributionCard × N with selection state
 *
 * Content transitions use a 200ms fadeIn via AnimatePresence mode="wait".
 * The header uses a 300ms fadeIn + slideDown entrance animation.
 */
export function CampaignDashboard() {
  const { address, isConnected } = useAccount();
  const { distributions, distributionsLoading } = useShieldPayFactory();
  const [selectedAddress, setSelectedAddress] = useState<`0x${string}` | null>(null);

  return (
    <div className="space-y-8">
      {/* ── Dashboard header — 300ms fadeIn + slideDown ─────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 flex-wrap"
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            {/* h1 bold ≥28px (text-3xl = 30px) */}
            <h1
              className="text-3xl font-bold"
              style={{
                background: 'linear-gradient(135deg, hsl(213,31%,91%) 0%, hsl(262,83%,75%) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Your distributions
            </h1>
            {/* Count badge — shown only once data is loaded */}
            {!distributionsLoading && distributions && (
              <span
                className="text-sm font-mono px-2.5 py-0.5 rounded-full"
                style={{
                  background: 'hsla(262,83%,58%,0.12)',
                  border: '1px solid hsla(262,83%,58%,0.25)',
                  color: 'hsl(262,83%,75%)',
                }}
              >
                {distributions.length}
              </span>
            )}
          </div>

          {/* Sub-heading */}
          <p className="text-muted-foreground">
            Manage token payments and track claims
          </p>

          {/* Wallet address badge — shown when connected */}
          {isConnected && address && (
            <span className="inline-flex text-xs font-mono text-muted-foreground bg-muted/30 border border-border/40 px-2.5 py-1 rounded-full">
              {formatAddress(address)}
            </span>
          )}
        </div>

        {/* "Create distribution" primary CTA */}
        <Link href="/create">
          <Button size="lg" className="min-h-[44px] gap-2">
            <span>+</span>
            Create distribution
          </Button>
        </Link>
      </motion.div>

      {/* ── Content area — 200ms fadeIn transitions ──────────────────────── */}
      <AnimatePresence mode="wait">
        {/* 1. Loading skeletons */}
        {distributionsLoading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          </motion.div>
        )}

        {/* 2. No wallet connected */}
        {!distributionsLoading && !isConnected && (
          <motion.div
            key="no-wallet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <EmptyState variant="no-wallet" />
          </motion.div>
        )}

        {/* 3. Wallet connected but no distributions */}
        {!distributionsLoading &&
          isConnected &&
          (!distributions || distributions.length === 0) && (
            <motion.div
              key="no-distributions"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <EmptyState variant="no-distributions" />
            </motion.div>
          )}

        {/* 4. Distributions list */}
        {!distributionsLoading &&
          isConnected &&
          distributions &&
          distributions.length > 0 && (
            <motion.div
              key="distributions"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="space-y-4">
                {distributions.map((addr, i) => (
                  <DistributionCard
                    key={addr}
                    distributionAddress={addr}
                    isSelected={selectedAddress === addr}
                    onSelect={(a) => setSelectedAddress(a)}
                    index={i}
                  />
                ))}
              </div>
            </motion.div>
          )}
      </AnimatePresence>
    </div>
  );
}

export default CampaignDashboard;
