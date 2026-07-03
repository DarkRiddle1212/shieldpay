/**
 * Contract interaction hooks using wagmi
 */

import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { getContractAddresses } from '@/lib/contracts/addresses';
import { ShieldPayFactoryABI, ShieldPayDistributionABI, ShieldPayTestTokenABI } from '@/lib/contracts/abis';

/**
 * Hook to get contract addresses for the current chain
 */
export function useContractAddresses() {
  const { chain } = useAccount();
  return getContractAddresses(chain?.id || 11155111); // Default to Sepolia
}

/**
 * Hook for ShieldPayFactory contract interactions
 *
 * Exposes:
 *   createDistribution(token, campaignName) — calls deployDistribution on the factory
 *   distributions — list of 0x${string}[] from getDistributionsByCreator
 *   distributionsLoading: boolean
 *   hash, error, isPending, isConfirming, isConfirmed
 */
export function useShieldPayFactory() {
  const addresses = useContractAddresses();
  const { address: account } = useAccount();
  const { writeContract, data: hash, error, isPending } = useWriteContract();

  // Deploy a new distribution campaign.
  // The spec calls this createDistribution; the actual contract function is deployDistribution.
  const createDistribution = (token: `0x${string}`, campaignName: string) => {
    writeContract({
      address: addresses.ShieldPayFactory,
      abi: ShieldPayFactoryABI,
      functionName: 'deployDistribution',
      args: [token, campaignName],
    });
  };

  // Get distributions created by the connected wallet
  const { data: distributions, isLoading: distributionsLoading } = useReadContract({
    address: addresses.ShieldPayFactory,
    abi: ShieldPayFactoryABI,
    functionName: 'getDistributionsByCreator',
    args: account ? [account] : undefined,
    query: { enabled: !!account },
  });

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  return {
    createDistribution,
    distributions: distributions as `0x${string}`[] | undefined,
    distributionsLoading,
    hash,
    error,
    isPending,
    isConfirming,
    isConfirmed,
  };
}

/**
 * Hook for ShieldPayDistribution contract interactions
 *
 * Exposes:
 *   claim()                   — calls claim on the distribution contract
 *   finalize()                — calls finalizeDistribution
 *   owner                     — from creator() read
 *   finalized                 — from isFinalized() read
 *   recipients                — from getRecipients() read
 *   recipientCount            — from totalRecipients() read
 *   isEligible                — from isRecipient(address) read
 *   hasClaimed                — from hasClaimed(address) mapping read
 */
export function useShieldPayDistribution(distributionAddress?: `0x${string}`) {
  const { address: account } = useAccount();
  const { writeContract, data: hash, error, isPending } = useWriteContract();

  const enabled = !!distributionAddress;

  // Read campaign info
  const { data: campaignName } = useReadContract({
    address: distributionAddress,
    abi: ShieldPayDistributionABI,
    functionName: 'campaignName',
    query: { enabled },
  });

  // owner — mapped from creator()
  const { data: creator } = useReadContract({
    address: distributionAddress,
    abi: ShieldPayDistributionABI,
    functionName: 'creator',
    query: { enabled },
  });

  const { data: token } = useReadContract({
    address: distributionAddress,
    abi: ShieldPayDistributionABI,
    functionName: 'token',
    query: { enabled },
  });

  // finalized — from isFinalized()
  const { data: finalized } = useReadContract({
    address: distributionAddress,
    abi: ShieldPayDistributionABI,
    functionName: 'isFinalized',
    query: { enabled },
  });

  // recipients — from getRecipients()
  const { data: recipients } = useReadContract({
    address: distributionAddress,
    abi: ShieldPayDistributionABI,
    functionName: 'getRecipients',
    query: { enabled },
  });

  // recipientCount — from totalRecipients()
  const { data: recipientCount } = useReadContract({
    address: distributionAddress,
    abi: ShieldPayDistributionABI,
    functionName: 'totalRecipients',
    query: { enabled },
  });

  // isEligible — from isRecipient(address)
  const { data: isEligible } = useReadContract({
    address: distributionAddress,
    abi: ShieldPayDistributionABI,
    functionName: 'isRecipient',
    args: account ? [account] : undefined,
    query: { enabled: enabled && !!account },
  });

  // hasClaimed — from hasClaimed(address) mapping
  const { data: hasClaimed } = useReadContract({
    address: distributionAddress,
    abi: ShieldPayDistributionABI,
    functionName: 'hasClaimed',
    args: account ? [account] : undefined,
    query: { enabled: enabled && !!account },
  });

  // Claim tokens (recipient only) — calls claim()
  const claim = () => {
    writeContract({
      address: distributionAddress!,
      abi: ShieldPayDistributionABI,
      functionName: 'claim',
    });
  };

  // Finalize distribution (creator only) — calls finalizeDistribution()
  const finalize = () => {
    writeContract({
      address: distributionAddress!,
      abi: ShieldPayDistributionABI,
      functionName: 'finalizeDistribution',
    });
  };

  // Add recipients in batch (creator only)
  const addRecipientsBatch = (
    recipients: `0x${string}`[],
    encryptedAmounts: `0x${string}`[],
    inputProofs: `0x${string}`[],
  ) => {
    writeContract({
      address: distributionAddress!,
      abi: ShieldPayDistributionABI,
      functionName: 'addRecipientsBatch',
      args: [recipients, encryptedAmounts, inputProofs],
    });
  };

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  return {
    // Read data
    campaignName: campaignName as string | undefined,
    /** Distribution creator address — aliased as `owner` per spec */
    owner: creator as `0x${string}` | undefined,
    creator: creator as `0x${string}` | undefined,
    token: token as `0x${string}` | undefined,
    finalized: finalized as boolean | undefined,
    recipients: recipients as `0x${string}`[] | undefined,
    recipientCount: recipientCount as bigint | undefined,
    isEligible: isEligible as boolean | undefined,
    hasClaimed: hasClaimed as boolean | undefined,

    // Write functions
    claim,
    finalize,
    addRecipientsBatch,

    // Transaction state
    hash,
    error,
    isPending,
    isConfirming,
    isConfirmed,
  };
}

/**
 * Hook for ShieldPayTestToken contract interactions
 *
 * Exposes:
 *   tokenAddress — the contract address
 *   name, symbol — token name and symbol
 */
export function useShieldPayTestToken() {
  const addresses = useContractAddresses();
  const { writeContract, data: hash, error, isPending } = useWriteContract();
  const { address: account } = useAccount();

  // Read token info
  const { data: name } = useReadContract({
    address: addresses.ShieldPayTestToken,
    abi: ShieldPayTestTokenABI,
    functionName: 'name',
  });

  const { data: symbol } = useReadContract({
    address: addresses.ShieldPayTestToken,
    abi: ShieldPayTestTokenABI,
    functionName: 'symbol',
  });

  // Mint tokens using plaintext amount (for testing)
  const mintPlaintext = (to: `0x${string}`, amount: bigint) => {
    writeContract({
      address: addresses.ShieldPayTestToken,
      abi: ShieldPayTestTokenABI,
      functionName: 'mintPlaintext',
      args: [to, amount],
    });
  };

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  return {
    // Token address
    tokenAddress: addresses.ShieldPayTestToken,

    // Token info
    name: name as string | undefined,
    symbol: symbol as string | undefined,

    // Write functions
    mintPlaintext,

    // Transaction state
    hash,
    error,
    isPending,
    isConfirming,
    isConfirmed,
  };
}
