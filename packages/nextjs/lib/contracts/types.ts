/**
 * Contract types for ShieldPay FHEVM contracts
 * Generated from compiled artifacts
 */

export interface ShieldPayDistribution {
  address: `0x${string}`;
  abi: readonly any[];
}

export interface ShieldPayFactory {
  address: `0x${string}`;
  abi: readonly any[];
}

export interface ShieldPayTestToken {
  address: `0x${string}`;
  abi: readonly any[];
}

// Contract events
export interface DistributionCreatedEvent {
  creator: `0x${string}`;
  distributionAddress: `0x${string}`;
  token: `0x${string}`;
  campaignName: string;
  timestamp: bigint;
}

export interface AllocationAddedEvent {
  recipient: `0x${string}`;
  distributionAddress: `0x${string}`;
}

export interface TokensClaimedEvent {
  recipient: `0x${string}`;
  amount: bigint; // This will be encrypted in FHEVM
  distributionAddress: `0x${string}`;
}

export interface Allocation {
  recipient: `0x${string}`;
  amount: bigint; // Encrypted amount
  claimed: boolean;
  distributionAddress: `0x${string}`;
}

// ─── UI Data Models ───────────────────────────────────────────────────────────

/** A single row parsed from an uploaded CSV file. */
export interface CsvRow {
  address: string;
  amount: string;
}

/** A recipient address paired with its FHEVM-encrypted allocation handle. */
export interface BulkAllocation {
  recipient: `0x${string}`;
  encryptedAmount: `0x${string}`;
}

/** Campaign data as entered in the wizard. */
export interface Campaign {
  name: string;
  tokenAddress: `0x${string}`;
  allocations: CsvRow[];
  distributionAddress?: `0x${string}`;
}

/** The five steps of the distribution creation wizard. */
export type WizardStep = 'details' | 'upload' | 'review' | 'encrypt' | 'deploy';

/** Full state of the CampaignCreator wizard. */
export interface WizardState {
  step: WizardStep;
  campaignName: string;
  tokenAddress: string;
  allocations: CsvRow[];
  encryptedAllocations: BulkAllocation[];
  encryptProgress: number;     // 0–100
  encryptingIndex: number;     // current record being encrypted
  error: string | null;
  deployHash: `0x${string}` | null;
  deployedAddress: `0x${string}` | null;
}

/** The lifecycle status of a deployed distribution. */
export type DistributionStatus = 'claimable' | 'active' | 'draft';
