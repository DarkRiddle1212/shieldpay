# ShieldPay Smart Contracts

Confidential token distribution platform built on FHEVM (Zama).

## 🏗️ Architecture

### Contracts

- **ShieldPayFactory.sol** - Factory for deploying distribution campaigns
- **ShieldPayDistribution.sol** - Individual distribution campaign with encrypted allocations
- **ShieldPayTestToken.sol** - Mock ERC-7984 confidential token for testing

### Key Features

- **Encrypted Allocations**: Recipient amounts are fully encrypted using FHEVM
- **Client-Side Encryption**: CSV amounts encrypted in browser before submission
- **Auditor Compliance**: Optional auditor can reencrypt specific allocations
- **Batch Operations**: Add multiple recipients in a single transaction
- **ACL Management**: Granular access control for encrypted data

## 🚀 Setup

### Prerequisites

- Node.js v18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your values
```

### Environment Variables

```env
PRIVATE_KEY=your_private_key_here
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
ETHERSCAN_API_KEY=your_etherscan_api_key
```

## 🧪 Testing

```bash
# Run all tests
npx hardhat test

# Run specific test file
npx hardhat test test/ShieldPayFactory.test.ts

# Run with gas reporting
REPORT_GAS=true npx hardhat test

# Run with coverage
npx hardhat coverage
```

## 📦 Compilation

```bash
# Compile contracts
npx hardhat compile

# Clean and recompile
npx hardhat clean && npx hardhat compile
```

## 🚢 Deployment

### Local Network

```bash
# Start local node
npx hardhat node

# Deploy to local network (in another terminal)
npx hardhat run scripts/deploy.ts --network localhost
```

### Sepolia Testnet

```bash
# Deploy to Sepolia
npx hardhat run scripts/deploy.ts --network sepolia
```

## 🔧 Generate TypeScript Types

After any contract changes, regenerate TypeScript types for the frontend:

```bash
# Compile contracts first
npx hardhat compile

# Generate TypeScript ABIs
npx hardhat typechain
```

## 📝 Contract Interfaces

### ShieldPayFactory

```solidity
function deployDistribution(address tokenAddress, string memory campaignName) external returns (address);
function getAllDistributions() external view returns (address[] memory);
function getDistributionsByCreator(address creator) external view returns (address[] memory);
function getDistributionCount() external view returns (uint256);
function isDistribution(address addr) external view returns (bool);
```

### ShieldPayDistribution

```solidity
// Admin functions
function addRecipient(address recipient, einput encryptedAmount, bytes calldata inputProof) external;
function addRecipientsBatch(address[] calldata recipients, einput[] calldata encryptedAmounts, bytes[] calldata inputProofs) external;
function finalizeDistribution() external;
function setAuditor(address auditor) external;

// Recipient functions
function claim() external;
function viewMyAllocation() external view returns (euint64);
function getClaimStatus(address recipient) external view returns (bool);

// Auditor functions
function requestAuditReencrypt(address recipient) external view returns (euint64);

// View functions
function getCampaignInfo() external view returns (...);
function isRecipient(address addr) external view returns (bool);
function getRecipients() external view returns (address[] memory);
```

### ShieldPayTestToken

```solidity
function mint(address to, einput encryptedAmount, bytes calldata inputProof) external;
function mintPlaintext(address to, uint64 amount) external;
function burn(einput encryptedAmount, bytes calldata inputProof) external;
function getInfo() external view returns (string memory, string memory);
```

## 🎯 Usage Flow

### 1. Deploy Campaign

```typescript
const factory = await ethers.getContractAt("ShieldPayFactory", factoryAddress);
const tx = await factory.deployDistribution(tokenAddress, "Q4 2024 Airdrop");
const receipt = await tx.wait();
// Get distribution address from DistributionCreated event
```

### 2. Add Recipients (Batch)

```typescript
const distribution = await ethers.getContractAt("ShieldPayDistribution", distributionAddress);

// Encrypt amounts client-side using @zama-fhe/sdk
const encryptedAmounts = [...]; // einput[]
const inputProofs = [...]; // bytes[]

await distribution.addRecipientsBatch(recipientAddresses, encryptedAmounts, inputProofs);
```

### 3. Finalize Distribution

```typescript
await distribution.finalizeDistribution();
```

### 4. Recipients Claim

```typescript
await distribution.claim();
```

### 5. Recipients View Amount

```typescript
// Get encrypted allocation
const encryptedAmount = await distribution.viewMyAllocation();

// Sign EIP-712 message to reencrypt under user's public key
// Decrypt locally using @zama-fhe/sdk
```

## 🔒 Security Considerations

- **ACL Permissions**: Each encrypted value has explicit ACL permissions
- **Creator-Only Admin**: Only campaign creator can add recipients and finalize
- **One Claim Per Recipient**: Prevents double claiming
- **Auditor Privacy**: Auditor reencryption preserves privacy (not public decrypt)

## 📚 Resources

- [FHEVM Documentation](https://docs.zama.ai/fhevm)
- [ERC-7984 Standard](https://eips.ethereum.org/EIPS/eip-7984)
- [Hardhat Documentation](https://hardhat.org/docs)
- [@fhevm/hardhat-plugin](https://www.npmjs.com/package/@fhevm/hardhat-plugin)

## 📄 License

MIT
