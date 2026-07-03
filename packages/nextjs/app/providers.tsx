'use client';

import { useEffect, useMemo } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WagmiProvider, useChainId } from 'wagmi';
import { RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit';
import { ZamaProvider } from '@zama-fhe/react-sdk';
import { IndexedDBStorage, RelayerWeb, SepoliaConfig } from '@zama-fhe/sdk';
import { config, SUPPORTED_CHAIN } from '@/lib/wagmi';
import { WagmiSigner } from '@/lib/wagmiSigner';

// Module-scoped — chain-agnostic, no reason to rebuild on chain change.
// IndexedDBStorage lets keypair + EIP-712 session survive page reloads.
const signer = new WagmiSigner({ config });
const storage = new IndexedDBStorage('ShieldPayKeypairStore', 1);
const sessionStorage = new IndexedDBStorage('ShieldPaySignatureStore', 1);

// Custom dark theme matching our design system
const customTheme = darkTheme({
  accentColor: 'hsl(262, 83%, 58%)',
  accentColorForeground: 'hsl(213, 31%, 91%)',
  borderRadius: 'medium',
  fontStack: 'system',
  overlayBlur: 'small',
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

// Swap RelayerCleartext for local anvil (31337), RelayerWeb for real networks.
// Rebuilt on chain change so the right transport/worker is in place.
function ZamaRuntimeProvider({ children }: { children: React.ReactNode }) {
  const chainId = useChainId();

  const relayer = useMemo(() => {
    // For Sepolia, use the official SepoliaConfig from @zama-fhe/sdk
    return new RelayerWeb({
      getChainId: () => signer.getChainId(),
      transports: {
        [SepoliaConfig.chainId]: SepoliaConfig,
      },
    });
  }, [chainId]);

  useEffect(() => {
    return () => {
      relayer.terminate();
    };
  }, [relayer]);

  return (
    <ZamaProvider
      relayer={relayer}
      signer={signer}
      storage={storage}
      sessionStorage={sessionStorage}
    >
      {children}
    </ZamaProvider>
  );
}

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider
          theme={customTheme}
          initialChain={SUPPORTED_CHAIN}
          showRecentTransactions={true}
        >
          <ZamaRuntimeProvider>
            {children}
          </ZamaRuntimeProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
