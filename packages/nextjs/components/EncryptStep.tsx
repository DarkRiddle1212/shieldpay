'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, RotateCcw, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Circumference for r=45: 2 * π * 45 ≈ 282.74
const CIRCUMFERENCE = 2 * Math.PI * 45;

interface EncryptStepProps {
  /** 0–100 progress value */
  encryptProgress: number;
  /** Current record being encrypted (0-based index) */
  encryptingIndex: number;
  /** Total number of records to encrypt */
  totalCount: number;
  /** Non-null when an error has occurred */
  error: string | null;
  /** Called when user clicks "Retry" */
  onRetry: () => void;
  /** Called when user clicks "Start over" */
  onStartOver: () => void;
  /** Called after 600ms delay when progress reaches 100% */
  onComplete: () => void;
}

export default function EncryptStep({
  encryptProgress,
  encryptingIndex,
  totalCount,
  error,
  onRetry,
  onStartOver,
  onComplete,
}: EncryptStepProps) {
  const isComplete = encryptProgress >= 100 && error === null;
  const isInProgress = !isComplete && error === null;

  // Compute the stroke offset for the progress ring
  const offset = CIRCUMFERENCE - (Math.min(encryptProgress, 100) / 100) * CIRCUMFERENCE;

  // Auto-advance to DeployStep after 600ms when progress hits 100%
  const hasCalledComplete = useRef(false);
  useEffect(() => {
    if (encryptProgress >= 100 && error === null && !hasCalledComplete.current) {
      hasCalledComplete.current = true;
      const timer = setTimeout(() => {
        onComplete();
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [encryptProgress, error, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="glass-card rounded-xl p-6 flex flex-col items-center gap-6 w-full"
    >
      {/* Header */}
      <div className="text-center w-full">
        <h2 className="text-xl font-semibold text-foreground">
          {error ? 'Encryption Failed' : isComplete ? 'Encryption Complete' : 'Encrypting Allocations'}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          {error
            ? 'An error occurred during FHEVM encryption.'
            : 'Using Fully Homomorphic Encryption to protect allocation amounts.'}
        </p>
        <div className="mt-4 h-px bg-border/40 w-full" />
      </div>

      {/* Progress ring or completion checkmark */}
      <div className="relative flex items-center justify-center">
        <AnimatePresence mode="wait">
          {isComplete ? (
            /* Completed state: green checkmark with fade-in */
            <motion.div
              key="checkmark"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="flex items-center justify-center"
              aria-label="Encryption complete"
            >
              <CheckCircle2
                className="text-[hsl(142,76%,36%)]"
                size={48}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </motion.div>
          ) : (
            /* In-progress or error state: SVG ring */
            <motion.div
              key="ring"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative w-32 h-32 flex items-center justify-center"
            >
              <svg
                viewBox="0 0 100 100"
                className="w-32 h-32"
                role="progressbar"
                aria-valuenow={Math.round(encryptProgress)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Encryption progress: ${Math.round(encryptProgress)}%`}
              >
                {/* Background track */}
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="var(--border)"
                  strokeWidth="8"
                />
                {/* Animated progress arc */}
                <motion.circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke={error ? 'var(--destructive)' : 'var(--primary)'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={CIRCUMFERENCE}
                  transform="rotate(-90 50 50)"
                  animate={{ strokeDashoffset: offset }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                />
              </svg>

              {/* Percentage counter in center */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-mono font-semibold text-foreground text-lg select-none">
                  {Math.round(encryptProgress)}%
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Status text — shown only when in-progress (not error, not complete) */}
      {isInProgress && totalCount > 0 && (
        <p className="text-sm text-muted-foreground text-center">
          Encrypting allocation{' '}
          <span className="font-mono text-foreground">
            {encryptingIndex + 1}
          </span>{' '}
          of{' '}
          <span className="font-mono text-foreground">{totalCount}</span>
        </p>
      )}

      {/* Completion text */}
      {isComplete && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="text-sm text-[hsl(142,76%,36%)] text-center font-medium"
        >
          All {totalCount} allocation{totalCount !== 1 ? 's' : ''} encrypted successfully.
          Advancing to deployment…
        </motion.p>
      )}

      {/* FHEVM explanation */}
      {!error && (
        <div className="w-full rounded-lg border border-border/40 bg-muted/20 p-4 text-sm text-muted-foreground text-center space-y-1">
          <p className="font-medium text-foreground/80">About FHEVM Encryption</p>
          <p>
            Each allocation amount is encrypted on-chain using Zama&apos;s Fully Homomorphic
            Encryption Virtual Machine (FHEVM). Recipients can only decrypt their own
            allocation by signing with their wallet — amounts remain private to everyone else.
          </p>
        </div>
      )}

      {/* Error state */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="w-full flex flex-col items-center gap-4"
        >
          {/* Error message */}
          <div
            role="alert"
            className="w-full rounded-lg border border-destructive/30 bg-destructive/10 p-4 flex items-start gap-3"
          >
            <AlertCircle
              className="text-destructive mt-0.5 shrink-0"
              size={18}
              aria-hidden="true"
            />
            <div className="text-sm">
              <p className="font-medium text-destructive">Encryption error</p>
              <p className="text-destructive/80 mt-0.5">{error}</p>
            </div>
          </div>

          {/* Retry button */}
          <Button
            variant="default"
            size="default"
            onClick={onRetry}
            className="w-full sm:w-auto"
          >
            <RotateCcw size={16} aria-hidden="true" />
            Retry
          </Button>

          {/* Start over link */}
          <button
            type="button"
            onClick={onStartOver}
            className="text-sm text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring min-h-[44px] flex items-center"
          >
            <ArrowLeft size={14} className="mr-1" aria-hidden="true" />
            Start over
          </button>
        </motion.div>
      )}

      {/* NOTE: No Back or Cancel button while encryption is in-progress (Requirement 11.5) */}
    </motion.div>
  );
}
