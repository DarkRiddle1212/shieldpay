'use client';

/**
 * CampaignCreator — 5-step wizard shell
 *
 * Validates: Requirements 7 (step indicator), 11 (encrypt step),
 *            12 (deploy step), 21.5 (focus management on step transition)
 *
 * Preserves all FHEVM encryption logic from the original implementation.
 */

import { useReducer, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAccount } from 'wagmi';
import { useEncrypt } from '@zama-fhe/react-sdk';

import { StepIndicator } from '@/components/StepIndicator';
import { DetailsStep } from '@/components/DetailsStep';
import { CSVUploadStep } from '@/components/CSVUploadStep';
import { ReviewStep } from '@/components/ReviewStep';
import EncryptStep from '@/components/EncryptStep';
import DeployStep from '@/components/DeployStep';

import { useShieldPayFactory, useShieldPayTestToken } from '@/hooks/useContracts';
import type { WizardState, WizardStep, CsvRow, BulkAllocation } from '@/lib/contracts/types';

// ─── Step config ──────────────────────────────────────────────────────────────

const STEPS = [
  { id: 'details', label: 'Details' },
  { id: 'upload',  label: 'Upload CSV' },
  { id: 'review',  label: 'Review' },
  { id: 'encrypt', label: 'Encrypt' },
  { id: 'deploy',  label: 'Deploy' },
] as const;

/** Map wizard step name → 0-based index for StepIndicator */
const STEP_INDEX: Record<WizardStep, number> = {
  details: 0,
  upload:  1,
  review:  2,
  encrypt: 3,
  deploy:  4,
};

// ─── Wizard state management ──────────────────────────────────────────────────

type WizardAction =
  | { type: 'SET_STEP'; step: WizardStep }
  | { type: 'SET_NAME'; name: string }
  | { type: 'SET_TOKEN_ADDRESS'; address: string }
  | { type: 'SET_ALLOCATIONS'; allocations: CsvRow[] }
  | { type: 'SET_ENCRYPTED_ALLOCATIONS'; encrypted: BulkAllocation[] }
  | { type: 'SET_ENCRYPT_PROGRESS'; progress: number; index: number }
  | { type: 'SET_ERROR'; error: string | null }
  | { type: 'SET_DEPLOY_HASH'; hash: `0x${string}` }
  | { type: 'SET_DEPLOYED_ADDRESS'; address: `0x${string}` }
  | { type: 'RESET' };

const INITIAL_STATE: WizardState = {
  step:                 'details',
  campaignName:         '',
  tokenAddress:         '',
  allocations:          [],
  encryptedAllocations: [],
  encryptProgress:      0,
  encryptingIndex:      0,
  error:                null,
  deployHash:           null,
  deployedAddress:      null,
};

function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'SET_STEP':
      return { ...state, step: action.step };
    case 'SET_NAME':
      return { ...state, campaignName: action.name };
    case 'SET_TOKEN_ADDRESS':
      return { ...state, tokenAddress: action.address };
    case 'SET_ALLOCATIONS':
      return { ...state, allocations: action.allocations };
    case 'SET_ENCRYPTED_ALLOCATIONS':
      return { ...state, encryptedAllocations: action.encrypted };
    case 'SET_ENCRYPT_PROGRESS':
      return { ...state, encryptProgress: action.progress, encryptingIndex: action.index };
    case 'SET_ERROR':
      return { ...state, error: action.error };
    case 'SET_DEPLOY_HASH':
      return { ...state, deployHash: action.hash };
    case 'SET_DEPLOYED_ADDRESS':
      return { ...state, deployedAddress: action.address };
    case 'RESET':
      return INITIAL_STATE;
    default:
      return state;
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

interface CampaignCreatorProps {
  onCampaignCreated?: (campaignAddress: string) => void;
}

export function CampaignCreator({ onCampaignCreated }: CampaignCreatorProps) {
  const { address: userAddress, isConnected } = useAccount();
  const encrypt = useEncrypt();
  const factory = useShieldPayFactory();
  const testToken = useShieldPayTestToken();

  const [state, dispatch] = useReducer(wizardReducer, INITIAL_STATE);

  // Ref used for focus management: wraps the currently rendered step content
  const stepContentRef = useRef<HTMLDivElement>(null);

  // ── Focus management (Req 21.5) ────────────────────────────────────────────
  const focusFirstInteractive = useCallback(() => {
    const firstFocusable = stepContentRef.current?.querySelector<HTMLElement>(
      'input, button, [tabindex]:not([tabindex="-1"])',
    );
    firstFocusable?.focus();
  }, []);

  // ── Navigation helpers ─────────────────────────────────────────────────────

  const goTo = (step: WizardStep) => {
    dispatch({ type: 'SET_STEP', step });
    dispatch({ type: 'SET_ERROR', error: null });
  };

  const handleReset = () => {
    dispatch({ type: 'RESET' });
  };

  // ── FHEVM encrypt flow (preserved from original) ───────────────────────────

  const encryptAllocations = useCallback(async () => {
    if (!userAddress || state.allocations.length === 0) {
      dispatch({ type: 'SET_ERROR', error: 'Please connect wallet and upload CSV first' });
      return;
    }

    goTo('encrypt');
    dispatch({ type: 'SET_ENCRYPT_PROGRESS', progress: 0, index: 0 });

    try {
      const encrypted: BulkAllocation[] = [];

      for (let i = 0; i < state.allocations.length; i++) {
        const allocation = state.allocations[i];
        const amount = BigInt(Math.floor(parseFloat(allocation.amount) * 1e18));

        const result = await encrypt.mutateAsync({
          values: [{ value: amount, type: 'euint64' }],
          contractAddress: state.tokenAddress as `0x${string}`,
          userAddress: userAddress,
        });

        console.log(`Encrypted allocation ${i}:`, {
          recipient:       allocation.address,
          originalAmount:  allocation.amount,
          encryptedHandle: result.handles[0],
          inputProof:      result.inputProof,
        });

        encrypted.push({
          recipient:       allocation.address as `0x${string}`,
          // handles[0] from the FHEVM SDK is a Uint8Array that represents a hex handle;
          // cast to the expected on-chain hex string type
          encryptedAmount: result.handles[0] as unknown as `0x${string}`,
        });

        dispatch({
          type:     'SET_ENCRYPT_PROGRESS',
          progress: ((i + 1) / state.allocations.length) * 100,
          index:    i,
        });

        // Small delay to show progress
        await new Promise<void>((resolve) => setTimeout(resolve, 100));
      }

      dispatch({ type: 'SET_ENCRYPTED_ALLOCATIONS', encrypted });
      // EncryptStep auto-advances via its onComplete callback after 600ms
    } catch (err) {
      console.error('Encryption error:', err);
      dispatch({
        type:  'SET_ERROR',
        error: `Encryption failed: ${err instanceof Error ? err.message : 'Unknown error'}`,
      });
    }
  }, [userAddress, state.allocations, state.tokenAddress, encrypt]);

  // ── Deploy handler (preserved from original) ──────────────────────────────

  const handleDeploy = () => {
    if (!state.campaignName || !state.tokenAddress || state.encryptedAllocations.length === 0) {
      dispatch({ type: 'SET_ERROR', error: 'Please fill all required fields' });
      return;
    }
    factory.createDistribution(state.tokenAddress as `0x${string}`, state.campaignName);
  };

  // Sync factory confirmed state → deployed address
  // Use distributions[0] as fallback since wagmi writeContract doesn't capture return values
  if (factory.isConfirmed && state.deployedAddress === null) {
    const addr = factory.distributions?.[0];
    if (addr) {
      dispatch({ type: 'SET_DEPLOYED_ADDRESS', address: addr });
      onCampaignCreated?.(addr);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  const currentStepIndex = STEP_INDEX[state.step];

  return (
    <div className="max-w-2xl mx-auto w-full space-y-6">
      {/* Step progress indicator (Req 7) */}
      <StepIndicator
        steps={STEPS as unknown as Array<{ id: string; label: string }>}
        currentStep={currentStepIndex}
      />

      {/* Outer container */}
      <div>
        {/*
         * AnimatePresence with mode="wait" — exit first, then enter (Req 21.5)
         * Exit:  opacity → 0, x → -20, 150ms ease-in
         * Enter: x 20 → 0, opacity 0 → 1, 200ms ease-out
         */}
        <AnimatePresence mode="wait">
          <motion.div
            key={state.step}
            ref={stepContentRef}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onAnimationComplete={focusFirstInteractive}
          >
            {/* ── Step 1: Details ─────────────────────────────────── */}
            {state.step === 'details' && (
              <DetailsStep
                campaignName={state.campaignName}
                tokenAddress={state.tokenAddress}
                onNameChange={(name) => dispatch({ type: 'SET_NAME', name })}
                onTokenAddressChange={(address) =>
                  dispatch({ type: 'SET_TOKEN_ADDRESS', address })
                }
                onContinue={() => goTo('upload')}
              />
            )}

            {/* ── Step 2: Upload CSV ──────────────────────────────── */}
            {state.step === 'upload' && (
              <CSVUploadStep
                allocations={state.allocations}
                onAllocationsChange={(allocations) =>
                  dispatch({ type: 'SET_ALLOCATIONS', allocations })
                }
                onBack={() => goTo('details')}
                onContinue={() => goTo('review')}
              />
            )}

            {/* ── Step 3: Review ──────────────────────────────────── */}
            {state.step === 'review' && (
              <ReviewStep
                allocations={state.allocations}
                tokenSymbol={testToken.symbol ?? 'TOKEN'}
                isConnected={isConnected}
                onBack={() => goTo('upload')}
                onContinue={encryptAllocations}
              />
            )}

            {/* ── Step 4: Encrypt ─────────────────────────────────── */}
            {state.step === 'encrypt' && (
              <EncryptStep
                encryptProgress={state.encryptProgress}
                encryptingIndex={state.encryptingIndex}
                totalCount={state.allocations.length}
                error={state.error}
                onRetry={encryptAllocations}
                onStartOver={handleReset}
                onComplete={() => goTo('deploy')}
              />
            )}

            {/* ── Step 5: Deploy ──────────────────────────────────── */}
            {state.step === 'deploy' && (
              <DeployStep
                campaignName={state.campaignName}
                tokenAddress={state.tokenAddress}
                recipientCount={state.allocations.length}
                totalAllocation={state.allocations.reduce(
                  (sum, r) => sum + parseFloat(r.amount),
                  0,
                )}
                tokenSymbol={testToken.symbol ?? 'TOKEN'}
                deployHash={factory.hash ?? null}
                deployedAddress={state.deployedAddress}
                isPending={factory.isPending}
                isConfirming={factory.isConfirming}
                isConfirmed={factory.isConfirmed}
                error={factory.error ? factory.error.message : null}
                onDeploy={handleDeploy}
                onStartOver={handleReset}
                onCreateAnother={handleReset}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
