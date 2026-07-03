import hre from "hardhat";
import { ethers } from "ethers";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { config as dotenvConfig } from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenvConfig({ path: join(__dirname, "../.env.local") });
dotenvConfig({ path: join(__dirname, "../.env") });

async function main() {
  console.log("🚀 Deploying ShieldPay contracts...\n");

  // Verify environment variables
  if (!process.env.SEPOLIA_RPC_URL || !process.env.DEPLOYER_PRIVATE_KEY) {
    throw new Error("Missing SEPOLIA_RPC_URL or DEPLOYER_PRIVATE_KEY in .env.local");
  }

  // Create provider and wallet
  const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
  const wallet = new ethers.Wallet(process.env.DEPLOYER_PRIVATE_KEY!, provider);
  
  console.log("Deployer address:", wallet.address);
  const balance = await provider.getBalance(wallet.address);
  console.log("Deployer balance:", ethers.formatEther(balance), "ETH\n");

  // Load compiled contracts
  const testTokenArtifact = JSON.parse(
    readFileSync(join(__dirname, "../artifacts/contracts/ShieldPayTestToken.sol/ShieldPayTestToken.json"), "utf8")
  );
  const factoryArtifact = JSON.parse(
    readFileSync(join(__dirname, "../artifacts/contracts/ShieldPayFactory.sol/ShieldPayFactory.json"), "utf8")
  );

  // 1. Deploy ShieldPayTestToken
  console.log("📝 Deploying ShieldPayTestToken...");
  const TestTokenFactory = new ethers.ContractFactory(
    testTokenArtifact.abi,
    testTokenArtifact.bytecode,
    wallet
  );
  const testToken = await TestTokenFactory.deploy("ShieldPay Test Token", "SPTT");
  await testToken.waitForDeployment();
  const testTokenAddress = await testToken.getAddress();
  console.log("✅ ShieldPayTestToken deployed to:", testTokenAddress);
  console.log("   Transaction:", testToken.deploymentTransaction()?.hash, "\n");

  // 2. Deploy ShieldPayFactory
  console.log("📝 Deploying ShieldPayFactory...");
  const FactoryFactory = new ethers.ContractFactory(
    factoryArtifact.abi,
    factoryArtifact.bytecode,
    wallet
  );
  const factory = await FactoryFactory.deploy();
  await factory.waitForDeployment();
  const factoryAddress = await factory.getAddress();
  console.log("✅ ShieldPayFactory deployed to:", factoryAddress);
  console.log("   Transaction:", factory.deploymentTransaction()?.hash, "\n");

  // Summary
  console.log("=" .repeat(60));
  console.log("🎉 DEPLOYMENT COMPLETE");
  console.log("=" .repeat(60));
  console.log("ShieldPayFactory:", factoryAddress);
  console.log("ShieldPayTestToken:", testTokenAddress);
  console.log("=" .repeat(60));
  console.log("\n📋 Etherscan Links:");
  console.log("Factory:", `https://sepolia.etherscan.io/address/${factoryAddress}`);
  console.log("Token:", `https://sepolia.etherscan.io/address/${testTokenAddress}`);

  // Save deployment addresses
  const deployment = {
    network: "sepolia",
    chainId: 11155111,
    factory: factoryAddress,
    testToken: testTokenAddress,
    deployer: wallet.address,
    timestamp: new Date().toISOString(),
    transactions: {
      factory: factory.deploymentTransaction()?.hash,
      token: testToken.deploymentTransaction()?.hash,
    }
  };

  console.log("\n📋 Deployment info:");
  console.log(JSON.stringify(deployment, null, 2));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
