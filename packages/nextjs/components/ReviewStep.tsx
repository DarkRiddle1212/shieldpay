'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatAddress, formatAmount, computeSummaryStats } from '@/lib/utils';
import type { CsvRow } from '@/lib/contracts/types';

// ─── Constants ────────────────────────────────────────────────────────────────

const MAX_VISIBLE_ROWS = 10;

// ─── Props ────────────────────────────────────────────────────────────────────

interface ReviewStepProps {
  allocations: CsvRow[];
  tokenSymbol: string;
  isConnected: boolean;
  onBack: () => void;
  onContinue: () => void;
}

// ─── Sub-component: Copy button for an address ───────────────────────────────

function AddressCopyButton({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(address).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label="Copy address"
      className="inline-flex items-center justify-center size-[28px] min-w-[28px] rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
    >
      {copied ? (
        <Check className="size-3.5 text-green-500" aria-hidden="true" />
      ) : (
        <Copy className="size-3.5" aria-hidden="true" />
      )}
    </button>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * ReviewStep — third wizard step.
 *
 * Requirements validated: 10.1–10.5
 *   10.1  Scrollable table, max 10 visible rows, sticky thead
 *   10.2  Address column: truncated via formatAddress(), font-mono, inline copy button
 *   10.3  Amount column: right-aligned, toLocaleString() formatted, font-mono
 *   10.4  Footer row "N more recipients not shown" when list > 10
 *   10.5  Summary stats bar, FHEVM callout, "Encrypt Allocations" button states
 */
export function ReviewStep({
  allocations,
  tokenSymbol,
  isConnected,
  onBack,
  onContinue,
}: ReviewStepProps) {
  // ── Derived values ─────────────────────────────────────────────────────────

  const visibleRows = allocations.slice(0, MAX_VISIBLE_ROWS);
  const hiddenCount = allocations.length - MAX_VISIBLE_ROWS;
  const hasMoreRows = hiddenCount > 0;

  const { count, total } = computeSummaryStats(allocations);

  // ── Encrypt button label/disabled state ────────────────────────────────────

  let encryptLabel: string;
  let encryptDisabled: boolean;

  if (!isConnected) {
    encryptLabel = 'Connect wallet first';
    encryptDisabled = true;
  } else if (allocations.length === 0) {
    encryptLabel = 'No recipients to encrypt';
    encryptDisabled = true;
  } else {
    encryptLabel = 'Encrypt Allocations';
    encryptDisabled = false;
  }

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
        <h2 className="text-xl font-semibold text-foreground">Review Allocations</h2>
        <p className="text-sm text-muted-foreground">Verify all recipients and amounts before encrypting.</p>
      </div>

      {/* Divider */}
      <div className="h-px bg-border/40" />

      {/* ── Summary stats bar ─────────────────────────────────────────────── */}
      {/* Req 10.5 — recipient count + sum + token symbol */}
      <div className="flex flex-wrap items-center gap-4 rounded-lg bg-muted/20 border border-border/40 px-4 py-3 text-sm">
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">Recipients</span>
          <span className="font-mono font-semibold text-foreground">{count}</span>
        </div>
        <div className="hidden sm:block h-4 w-px bg-border/60" aria-hidden="true" />
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">Total</span>
          <span className="font-mono font-semibold text-foreground">
            {formatAmount(String(total))} {tokenSymbol}
          </span>
        </div>
      </div>

      {/* ── Allocations table ─────────────────────────────────────────────── */}
      {/* Req 10.1 — scrollable, max 10 visible rows, sticky thead */}
      <div className="overflow-auto max-h-[300px] rounded-lg border border-border/40 -mx-1">
        <table className="w-full text-sm border-collapse" style={{ minWidth: '360px' }}>
          {/* Req 10.1 — sticky thead */}
          <thead className="sticky top-0 bg-card z-10">
            <tr className="border-b border-border/60">
              <th
                scope="col"
                className="text-left px-4 py-2.5 font-medium text-muted-foreground"
              >
                Address
              </th>
              <th
                scope="col"
                className="text-right px-4 py-2.5 font-medium text-muted-foreground"
              >
                Amount
              </th>
            </tr>
          </thead>

          <tbody>
            {visibleRows.map((row, index) => (
              <tr
                key={`${row.address}-${index}`}
                className="border-b border-border/30 last:border-b-0 hover:bg-muted/10 transition-colors"
              >
                {/* Req 10.2 — truncated address, font-mono, copy button */}
                <td className="px-3 sm:px-4 py-2.5">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <span className="font-mono text-xs sm:text-sm text-foreground">
                      {formatAddress(row.address)}
                    </span>
                    <AddressCopyButton address={row.address} />
                  </div>
                </td>

                {/* Req 10.3 — right-aligned, toLocaleString formatted, font-mono */}
                <td className="px-3 sm:px-4 py-2.5 text-right font-mono text-xs sm:text-sm text-foreground">
                  {parseFloat(row.amount).toLocaleString()}
                </td>
              </tr>
            ))}

            {/* Empty state */}
            {allocations.length === 0 && (
              <tr>
                <td
                  colSpan={2}
                  className="px-4 py-6 text-center text-muted-foreground"
                >
                  No recipients loaded
                </td>
              </tr>
            )}
          </tbody>

          {/* Req 10.4 — footer row when list > 10 */}
          {hasMoreRows && (
            <tfoot>
              <tr className="border-t border-border/60 bg-muted/10">
                <td
                  colSpan={2}
                  className="px-4 py-2.5 text-center text-sm text-muted-foreground"
                >
                  {hiddenCount} more recipient{hiddenCount === 1 ? '' : 's'} not shown
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* ── FHEVM info callout ────────────────────────────────────────────── */}
      {/* Req 10.5 — encryption explanation */}
      <div className="flex gap-2 items-start text-sm text-muted-foreground bg-muted/20 rounded-lg p-3">
        <Info
          className="size-4 mt-0.5 shrink-0 text-primary"
          aria-hidden="true"
        />
        <p>
          Amounts will be encrypted using FHEVM technology — only each recipient
          can view their own allocation amount.
        </p>
      </div>

      {/* ── Navigation buttons ────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="w-full sm:w-auto min-h-[44px]"
        >
          Back
        </Button>

        {/* Req 10.5 — "Encrypt Allocations" button with three states */}
        <Button
          type="button"
          onClick={onContinue}
          disabled={encryptDisabled}
          className="w-full sm:flex-1 min-h-[44px]"
        >
          {encryptLabel}
        </Button>
      </div>
    </motion.div>
  );
}
