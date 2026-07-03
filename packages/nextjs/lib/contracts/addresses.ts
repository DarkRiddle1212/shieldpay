/**
 * Contract addresses for different networks
 * Update these when deploying to different networks
 */

export interface ContractAddresses {
  ShieldPayFactory: `0x${string}`;
  ShieldPayTestToken: `0x${string}`;
}

// Sepolia testnet addresses (deployed on 2026-06-19)
export const SEPOLIA_ADDRESSES: ContractAddresses = {
  ShieldPayFactory: "0x7aD00214dB9f147C3eAf2aC9B940c5B0A32eAe44",
  ShieldPayTestToken: "0x16f53b4C3BeC9EA01fA6aEE1C1402AB4Dc0BFD33",
};

// Local hardhat addresses (for development)
export const LOCAL_ADDRESSES: ContractAddresses = {
  ShieldPayFactory: "0x5FbDB2315678afecb367f032d93F642f64180aa3", // Default hardhat first contract
  ShieldPayTestToken: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512", // Default hardhat second contract
};

// FHEVM testnet addresses (when available)
export const FHEVM_ADDRESSES: ContractAddresses = {
  ShieldPayFactory: "0x0000000000000000000000000000000000000000", // TODO: Update when FHEVM testnet available
  ShieldPayTestToken: "0x0000000000000000000000000000000000000000", // TODO: Update when FHEVM testnet available
};

/**
 * Get contract addresses for the current network
 */
export function getContractAddresses(chainId: number): ContractAddresses {
  switch (chainId) {
    case 11155111: // Sepolia
      return SEPOLIA_ADDRESSES;
    case 31337: // Local hardhat
      return LOCAL_ADDRESSES;
    // case FHEVM_CHAIN_ID: // When FHEVM testnet is available
    //   return FHEVM_ADDRESSES;
    default:
      console.warn(`No contract addresses configured for chain ID: ${chainId}`);
      return SEPOLIA_ADDRESSES; // Default fallback
  }
}