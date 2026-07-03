'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface EncryptedAmountRevealProps {
  /** Pre-formatted amount string, e.g. "1,234.56" */
  amount: string;
  /** Token symbol, e.g. "SPT" */
  symbol?: string;
  /** When false: scramble cipher chars. When true: settle digits left-to-right. */
  isRevealing: boolean;
  /** Fired 150ms after the last digit settles (or 150ms after mount when reducedMotion). */
  onRevealComplete?: () => void;
}

const CIPHER_CHARS = ['₿', '₮', '₽', '€'] as const;

function randomCipher(): string {
  return CIPHER_CHARS[Math.floor(Math.random() * CIPHER_CHARS.length)];
}

/**
 * EncryptedAmountReveal
 *
 * Scramble phase  (!isRevealing): each digit position cycles CIPHER_CHARS every 100ms.
 * Reveal phase    (isRevealing):  digits settle left-to-right, 120ms stagger, 150ms transition.
 * Reduced motion:                 skip scramble; fade in with 150ms opacity transition.
 *
 * Validates: Requirements 18.1–18.7, 19.10
 */
export function EncryptedAmountReveal({
  amount,
  symbol,
  isRevealing,
  onRevealComplete,
}: EncryptedAmountRevealProps) {
  const reducedMotion = useReducedMotion();

  // Parse amount into character array once
  const chars = amount.split('');

  // Identify digit positions (indices where chars[i] matches /\d/)
  const digitIndices = chars
    .map((c, i) => (/\d/.test(c) ? i : -1))
    .filter((i) => i !== -1);

  // Per-digit cipher display: maps position-index → current displayed cipher char
  const [cipherChars, setCipherChars] = useState<Record<number, string>>(() => {
    const init: Record<number, string> = {};
    digitIndices.forEach((i) => { init[i] = randomCipher(); });
    return init;
  });

  // Which digit positions have settled to their real value
  const [settledIndices, setSettledIndices] = useState<Set<number>>(new Set());

  // Whether the full reveal has finished (used to show symbol)
  const [revealComplete, setRevealComplete] = useState(false);

  // Stable ref for the callback to avoid stale closures.
  // Written in an effect (not during render) to satisfy React's rules for refs.
  const onRevealCompleteRef = useRef(onRevealComplete);
  useEffect(() => {
    onRevealCompleteRef.current = onRevealComplete;
  }, [onRevealComplete]);

  // Refs for all active intervals/timeouts so we can clean them up
  const intervalsRef = useRef<ReturnType<typeof setInterval>[]>([]);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearAllTimers = useCallback(() => {
    intervalsRef.current.forEach(clearInterval);
    intervalsRef.current = [];
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  }, []);

  // ── Scramble phase ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (isRevealing || reducedMotion) {
      // Nothing to scramble — intervals are handled elsewhere
      return;
    }

    // Spin up one interval per digit position
    digitIndices.forEach((charIdx) => {
      const id = setInterval(() => {
        setCipherChars((prev) => ({ ...prev, [charIdx]: randomCipher() }));
      }, 100);
      intervalsRef.current.push(id);
    });

    return () => {
      // Reset settled state when scramble phase ends
      setSettledIndices(new Set());
      setRevealComplete(false);
      clearAllTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRevealing, reducedMotion, amount]);

  // ── Reveal phase ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isRevealing) return;

    // Stop all scramble intervals
    clearAllTimers();

    if (reducedMotion) {
      // Reduced motion: settle everything immediately, 150ms callback.
      // Use queueMicrotask so state updates are batched after effect body.
      queueMicrotask(() => {
        setSettledIndices(new Set(digitIndices));
        setRevealComplete(true);
      });
      const id = setTimeout(() => onRevealCompleteRef.current?.(), 150);
      timeoutsRef.current.push(id);
      return () => clearAllTimers();
    }

    // Settle digits left-to-right with 120ms stagger + 150ms transition per digit
    digitIndices.forEach((charIdx, position) => {
      const delay = position * 120; // stagger
      const id = setTimeout(() => {
        setSettledIndices((prev) => {
          const next = new Set(prev);
          next.add(charIdx);
          return next;
        });

        // Last digit: fire onRevealComplete 150ms after it settles
        if (position === digitIndices.length - 1) {
          const completionId = setTimeout(() => {
            setRevealComplete(true);
            onRevealCompleteRef.current?.();
          }, 150);
          timeoutsRef.current.push(completionId);
        }
      }, delay);
      timeoutsRef.current.push(id);
    });

    return () => clearAllTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRevealing, reducedMotion, amount]);

  // ── Render ──────────────────────────────────────────────────────────────────

  // Under reduced motion, show everything with a single opacity wrapper
  if (reducedMotion) {
    return (
      <div aria-live="polite" aria-atomic="true" className="flex items-baseline gap-1 flex-wrap">
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: isRevealing ? 1 : 0.5 }}
          transition={{ duration: 0.15 }}
          className="font-mono font-semibold text-4xl md:text-5xl text-foreground"
        >
          {chars.map((char, i) =>
            /\d/.test(char) ? (
              <span key={i}>{char}</span>
            ) : (
              <span key={i} className="text-muted-foreground/50">{char}</span>
            )
          )}
        </motion.span>
        {symbol && revealComplete && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.15 }}
            className="text-xl text-muted-foreground ml-2"
          >
            {symbol}
          </motion.span>
        )}
      </div>
    );
  }

  return (
    <div aria-live="polite" aria-atomic="true" className="flex items-baseline gap-1 flex-wrap">
      <span className="font-mono font-semibold text-4xl md:text-5xl text-foreground">
        {chars.map((char, i) => {
          // Non-digit: static, muted
          if (!/\d/.test(char)) {
            return (
              <span key={i} className="text-muted-foreground/50">
                {char}
              </span>
            );
          }

          const isSettled = settledIndices.has(i);
          const displayChar = isSettled ? char : cipherChars[i] ?? randomCipher();

          return (
            <motion.span
              key={i}
              animate={{
                opacity: isSettled ? 1 : 0.7,
                y: isSettled ? 0 : 2,
              }}
              transition={{
                duration: 0.15,
                ease: 'easeOut',
              }}
              className={isSettled ? 'text-foreground' : 'text-muted-foreground'}
            >
              {displayChar}
            </motion.span>
          );
        })}
      </span>

      {symbol && revealComplete && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="text-xl text-muted-foreground ml-2"
        >
          {symbol}
        </motion.span>
      )}
    </div>
  );
}
