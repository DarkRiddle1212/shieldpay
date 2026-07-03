import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { CsvRow } from "./contracts/types"

// ─── Existing helpers ─────────────────────────────────────────────────────────

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatAddress(address: string, chars = 4): string {
  if (!address) return '';
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

// ─── Validation helpers ───────────────────────────────────────────────────────

/**
 * Returns true iff `s` is a well-formed Ethereum address: `0x` followed by
 * exactly 40 hex characters (case-insensitive).
 */
export function isValidEthereumAddress(s: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(s);
}

/**
 * Returns true iff the row has a valid Ethereum address AND an amount that
 * parses to a finite number via `parseFloat`.
 */
export function isValidCsvRow(row: { address: string; amount: string }): boolean {
  if (!isValidEthereumAddress(row.address)) return false;
  const parsed = parseFloat(row.amount);
  return !isNaN(parsed) && isFinite(parsed);
}

// ─── Computation helpers ──────────────────────────────────────────────────────

/**
 * Returns the count of rows and the exact arithmetic sum of their amounts.
 * Rows whose amount cannot be parsed are treated as 0.
 */
export function computeSummaryStats(rows: CsvRow[]): { count: number; total: number } {
  const count = rows.length;
  const total = rows.reduce((sum, row) => {
    const value = parseFloat(row.amount);
    return sum + (isNaN(value) ? 0 : value);
  }, 0);
  return { count, total };
}

// ─── Formatting helpers ───────────────────────────────────────────────────────

/**
 * Formats a numeric string with thousand separators.
 * Only `','` and `'.'` will appear as non-digit characters in the output.
 */
export function formatAmount(amount: string): string {
  const num = parseFloat(amount);
  if (isNaN(num)) return amount;
  return num.toLocaleString('en-US');
}

// ─── Browser helpers ──────────────────────────────────────────────────────────

/**
 * Triggers a client-side download of `content` as a UTF-8 text file named
 * `filename`.  Must be called in a browser context.
 */
export function downloadCSV(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
