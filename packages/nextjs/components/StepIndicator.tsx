'use client';

import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface StepIndicatorProps {
  steps: Array<{ id: string; label: string }>;
  /** 0-indexed index of the currently active step */
  currentStep: number;
}

type StepState = 'completed' | 'active' | 'upcoming';

// ─── Pure helper (exported for property-based tests) ─────────────────────────

/**
 * Returns the visual state of a step given its index and the currently active
 * step index.
 *
 * - stepIndex < activeStep  → 'completed'
 * - stepIndex === activeStep → 'active'
 * - stepIndex > activeStep  → 'upcoming'
 */
export function getStepState(
  stepIndex: number,
  activeStep: number,
): StepState {
  if (stepIndex < activeStep) return 'completed';
  if (stepIndex === activeStep) return 'active';
  return 'upcoming';
}

// ─── Sub-components ───────────────────────────────────────────────────────────

interface StepCircleProps {
  state: StepState;
  /** 1-based display number */
  number: number;
}

function StepCircle({ state, number }: StepCircleProps) {
  if (state === 'completed') {
    return (
      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
        <CheckCircle2 size={16} className="text-white" />
      </div>
    );
  }

  if (state === 'active') {
    return (
      <div
        className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-semibold text-sm shrink-0"
        style={{ boxShadow: '0 0 12px hsla(262,83%,58%,0.4)' }}
      >
        {number}
      </div>
    );
  }

  // upcoming
  return (
    <div className="w-8 h-8 rounded-full border-2 border-border flex items-center justify-center text-muted-foreground font-semibold text-sm shrink-0">
      {number}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  // The active step label is used for the mobile fallback text
  const activeLabel = steps[currentStep]?.label ?? '';
  const totalSteps = steps.length;

  return (
    <nav aria-label="Progress">
      {/* ── Mobile fallback (< 640 px) ── */}
      <p className="sm:hidden text-sm text-muted-foreground text-center py-2">
        <span className="font-semibold text-foreground">{activeLabel}</span>
        {' '}—{' '}
        <span>
          Step {currentStep + 1} of {totalSteps}
        </span>
      </p>

      {/* ── Full indicator (≥ 640 px) ── */}
      <ol
        className="hidden sm:flex items-center w-full"
        aria-label="Wizard steps"
      >
        {steps.map((step, index) => {
          const state = getStepState(index, currentStep);
          const isLast = index === totalSteps - 1;
          // Connector is filled when this step (left side) is completed
          const connectorFilled = state === 'completed';

          return (
            <li
              key={step.id}
              className="flex items-center flex-1 last:flex-none"
              aria-current={state === 'active' ? 'step' : undefined}
            >
              {/* Step node */}
              <div className="flex flex-col items-center">
                <StepCircle state={state} number={index + 1} />
                <span
                  className={cn(
                    'text-xs mt-1 text-center hidden sm:block max-w-[80px] truncate',
                    state === 'upcoming'
                      ? 'text-muted-foreground'
                      : 'text-foreground',
                  )}
                >
                  {step.label}
                </span>
              </div>

              {/* Connector line (rendered after every step except the last) */}
              {!isLast && (
                <div
                  className={cn(
                    'flex-1 h-px mx-2 transition-colors duration-300',
                    connectorFilled ? 'bg-primary' : 'bg-border',
                  )}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default StepIndicator;
