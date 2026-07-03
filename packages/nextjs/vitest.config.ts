import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['**/__tests__/**/*.test.ts', '**/__tests__/**/*.test.tsx'],
    globals: true,
    server: {
      deps: {
        // Force ESM-only packages to be bundled by Vite so they work in node env
        inline: [
          'wagmi',
          'viem',
          '@rainbow-me/rainbowkit',
          '@tanstack/react-query',
          '@zama-fhe/react-sdk',
          '@zama-fhe/sdk',
        ],
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },

});
