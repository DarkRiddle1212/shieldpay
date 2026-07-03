import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-ethers";
// import "@typechain/hardhat"; // Disabled - incompatible with Hardhat 3
// import "@fhevm/hardhat-plugin"; // Temporarily disabled due to compatibility issues
import * as dotenv from "dotenv";
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

// ESM compatibility for __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env.local first (takes precedence), then .env
dotenv.config({ path: resolve(__dirname, '.env.local') });
dotenv.config();

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.27",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
      evmVersion: "cancun",
    },
  },
  networks: {
    sepolia: {
      type: 'http' as const,
      url: process.env.SEPOLIA_RPC_URL || "",
      accounts: process.env.DEPLOYER_PRIVATE_KEY ? [process.env.DEPLOYER_PRIVATE_KEY] : [],
      chainId: 11155111,
    },
  },
  plugins: [{ id: "hardhat-ethers" }],
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
  // typechain disabled - incompatible with Hardhat 3
  // typechain: {
  //   outDir: "../nextjs/lib/contracts",
  //   target: "ethers-v6",
  //   alwaysGenerateOverloads: false,
  //   externalArtifacts: ["artifacts/contracts/**/*.json"],
  // },
};

export default config;
