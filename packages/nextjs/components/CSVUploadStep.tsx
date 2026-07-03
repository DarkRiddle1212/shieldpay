'use client';

import { useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Upload } from 'lucide-react';
import Papa from 'papaparse';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { isValidCsvRow, downloadCSV } from '@/lib/utils';
import type { CsvRow } from '@/lib/contracts/types';

// ─── Props ────────────────────────────────────────────────────────────────────

interface CSVUploadStepProps {
  allocations: CsvRow[];
  onAllocationsChange: (rows: CsvRow[]) => void;
  onBack: () => void;
  onContinue: () => void;
}

// ─── Sample CSV content ───────────────────────────────────────────────────────

const SAMPLE_CSV_CONTENT =
  'address,amount\n' +
  '0x1234567890abcdef1234567890abcdef12345678,100\n' +
  '0xabcdef1234567890abcdef1234567890abcdef12,250';

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * CSVUploadStep — second wizard step.
 *
 * Requirements validated: 9.1–9.7
 *   9.1  Drop zone with dashed border, upload icon, primary label, format hint
 *   9.2  Drag-active state: border-primary bg-primary/5
 *   9.3  Success state: filename, recipient count, "Remove" link
 *   9.4  File type error without clearing valid previous state
 *   9.5  Row validation error with count + expected format example
 *   9.6  papaparse used for parsing; all rows validated
 *   9.7  "Download sample CSV", "Back", "Review Allocations" buttons
 */
export function CSVUploadStep({
  allocations,
  onAllocationsChange,
  onBack,
  onContinue,
}: CSVUploadStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Local state ────────────────────────────────────────────────────────────
  const [isDragActive, setIsDragActive] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileTypeError, setFileTypeError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [validRows, setValidRows] = useState<CsvRow[]>(allocations);

  // ── File processing ────────────────────────────────────────────────────────

  const processFile = useCallback(
    (file: File) => {
      // Req 9.4 — file type check; do NOT clear existing valid state on error
      if (!file.name.endsWith('.csv')) {
        setFileTypeError('Only CSV files are supported');
        return;
      }

      // Clear file-type error when processing a valid CSV
      setFileTypeError(null);

      Papa.parse<CsvRow>(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const allRows = results.data;
          const invalidCount = allRows.filter((row) => !isValidCsvRow(row)).length;

          // Req 9.5 — row validation error: count + expected format example
          if (invalidCount > 0) {
            setValidationError(
              `${invalidCount} row${invalidCount === 1 ? '' : 's'} have invalid format. Expected: address, amount`
            );
          } else {
            setValidationError(null);
          }

          // Keep only valid rows
          const parsed = allRows.filter((row) => isValidCsvRow(row));
          setValidRows(parsed);
          onAllocationsChange(parsed);
          setFileName(file.name);
        },
        error: () => {
          setValidationError('Failed to parse CSV file. Please check the file and try again.');
        },
      });
    },
    [onAllocationsChange]
  );

  // ── Drag handlers ──────────────────────────────────────────────────────────

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = () => {
    setIsDragActive(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  // ── Click-to-upload ────────────────────────────────────────────────────────

  const handleZoneClick = () => {
    fileInputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    // Reset input so the same file can be re-selected after removal
    e.target.value = '';
  };

  // ── Remove uploaded file ───────────────────────────────────────────────────

  const handleRemove = () => {
    setFileName(null);
    setValidRows([]);
    setFileTypeError(null);
    setValidationError(null);
    onAllocationsChange([]);
  };

  // ── Sample CSV download ────────────────────────────────────────────────────

  const handleDownloadSample = () => {
    downloadCSV('sample.csv', SAMPLE_CSV_CONTENT);
  };

  // ── Derived ────────────────────────────────────────────────────────────────

  const hasValidFile = fileName !== null && validRows.length > 0;
  const reviewDisabled = validRows.length === 0;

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
        <h2 className="text-xl font-semibold text-foreground">Upload Recipients</h2>
        <p className="text-sm text-muted-foreground">Upload a CSV with wallet addresses and token amounts.</p>
      </div>

      {/* Divider */}
      <div className="h-px bg-border/40" />

      {/* ── Drop zone / Success state ─────────────────────────────────────── */}
      <div className="space-y-2">
        <Label htmlFor="csv-upload">Upload Recipients CSV</Label>

        {hasValidFile ? (
          /* Req 9.3 — success state replaces drop zone */
          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/20 px-4 py-3 min-h-[44px]">
            <div className="flex items-center gap-3 text-sm">
              <span className="font-medium text-foreground truncate max-w-[120px] sm:max-w-[200px]">
                {fileName}
              </span>
              <span className="text-muted-foreground">
                —{' '}
                <span className="font-mono font-medium text-foreground">
                  {validRows.length}
                </span>{' '}
                recipient{validRows.length === 1 ? '' : 's'}
              </span>
            </div>
            {/* Req 9.3 — "Remove" link; min 44×44px touch target */}
            <button
              type="button"
              onClick={handleRemove}
              aria-label="Remove uploaded CSV file"
              className="ml-4 min-h-[44px] min-w-[44px] flex items-center justify-center text-sm text-destructive hover:text-destructive/80 transition-colors focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
            >
              Remove
            </button>
          </div>
        ) : (
          /* Req 9.1 — drop zone; Req 9.2 — drag-active state */
          <div
            role="button"
            tabIndex={0}
            aria-label="Click or drag and drop a CSV file here"
            onClick={handleZoneClick}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleZoneClick();
              }
            }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={[
              'flex flex-col items-center justify-center w-full min-h-[160px] rounded-lg border-2 border-dashed cursor-pointer transition-colors duration-200',
              isDragActive
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50',
            ].join(' ')}
          >
            <Upload
              className="mb-3 h-10 w-10 text-primary"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-foreground mb-1">
              Drop your CSV here, or click to browse
            </p>
            <p className="text-xs text-muted-foreground">
              Format: address, amount
            </p>
          </div>
        )}

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          id="csv-upload"
          type="file"
          accept=".csv"
          onChange={handleInputChange}
          className="sr-only"
          aria-hidden="true"
          tabIndex={-1}
        />
      </div>

      {/* ── Error messages ────────────────────────────────────────────────── */}

      {/* Req 9.4 — file type error */}
      {fileTypeError && (
        <div
          role="alert"
          aria-live="polite"
          className="text-destructive text-sm"
        >
          {fileTypeError}
        </div>
      )}

      {/* Req 9.5 — row validation error */}
      {validationError && (
        <div
          role="alert"
          aria-live="polite"
          className="text-destructive text-sm"
        >
          {validationError}
        </div>
      )}

      {/* ── Download sample CSV ───────────────────────────────────────────── */}
      {/* Req 9.7 — sample CSV download button */}
      <div className="flex items-center justify-center">
        <button
          type="button"
          onClick={handleDownloadSample}
          className="min-h-[44px] min-w-[44px] px-2 text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 transition-colors"
        >
          Download sample CSV
        </button>
      </div>

      {/* ── Navigation buttons ────────────────────────────────────────────── */}
      {/* Req 9.7 — "Back" and "Review Allocations" buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="w-full sm:w-auto min-h-[44px]"
        >
          Back
        </Button>

        <Button
          type="button"
          onClick={onContinue}
          disabled={reviewDisabled}
          className="w-full sm:flex-1 min-h-[44px]"
          aria-describedby={reviewDisabled ? 'review-disabled-hint' : undefined}
        >
          Review Allocations
        </Button>
      </div>

      {/* Screen-reader hint when button is disabled */}
      {reviewDisabled && (
        <span id="review-disabled-hint" className="sr-only">
          Upload a valid CSV file to continue
        </span>
      )}
    </motion.div>
  );
}
