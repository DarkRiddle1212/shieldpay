'use client';

import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import Link from 'next/link';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import { Button } from '@/components/ui/button';

// Validates: Requirements 14.1–14.4

interface EmptyStateProps {
  variant: 'no-wallet' | 'no-distributions';
}

export default function EmptyState({ variant }: EmptyStateProps) {
  const { isConnected } = useAccount();

  const heading =
    variant === 'no-wallet' ? 'Connect your wallet' : 'No distributions yet';

  const subText =
    variant === 'no-wallet'
      ? 'Connect your wallet to create and manage token distributions.'
      : 'Distributions created by your wallet will appear here.';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="flex flex-col items-center justify-center py-12 sm:py-20 px-6 text-center gap-5"
    >
      {/* Shield icon with layered glow rings */}
      <div className="relative">
        <div
          className="absolute inset-0 rounded-full blur-xl opacity-30"
          style={{ background: 'radial-gradient(circle, hsla(262,83%,58%,0.6) 0%, transparent 70%)' }}
        />
        <div
          className="relative w-24 h-24 rounded-full flex items-center justify-center"
          style={{
            background: 'hsla(262,83%,58%,0.1)',
            border: '1px solid hsla(262,83%,58%,0.25)',
            boxShadow: '0 0 32px hsla(262,83%,58%,0.15)',
          }}
        >
          <Shield
            style={{ color: 'hsl(262,83%,70%)' }}
            size={40}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Heading */}
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-foreground">{heading}</h2>
        <p className="text-muted-foreground max-w-xs leading-relaxed">{subText}</p>
      </div>

      {/* CTA */}
      {variant === 'no-wallet' && (
        <div
          className="rounded-xl"
          style={{ boxShadow: '0 0 0 2px hsla(262,83%,58%,0.5)' }}
        >
          <ConnectButton />
        </div>
      )}

      {variant === 'no-distributions' && isConnected && (
        <Link href="/create">
          <Button size="lg" className="min-h-[44px] mt-1">Create your first distribution</Button>
        </Link>
      )}
    </motion.div>
  );
}
