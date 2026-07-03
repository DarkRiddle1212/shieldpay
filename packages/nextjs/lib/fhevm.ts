// fhevm.ts — re-exports helpers needed by the rest of the app.
// RelayerWeb, SepoliaConfig, and IndexedDBStorage are all exported from
// @zama-fhe/sdk (included as a dependency of @zama-fhe/react-sdk).
// Do NOT import from '@zama-fhe/relayer-sdk/web' — that sub-path does not exist.
export { RelayerWeb, SepoliaConfig, IndexedDBStorage } from '@zama-fhe/sdk';
