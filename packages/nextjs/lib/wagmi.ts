import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';
import { http } from 'viem';

// Get project ID from environment or use a placeholder for development
const projectId = process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID || 'placeholder-dev-id';

if (!process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID) {
  console.warn(
    'NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID is not set. Get one at https://cloud.walletconnect.com'
  );
}

export const config = getDefaultConfig({
  appName: 'ShieldPay',
  projectId,
  chains: [sepolia],
  transports: {
    [sepolia.id]: http(),
  },
  ssr: true, // For Next.js SSR support
});

export const SUPPORTED_CHAIN = sepolia;