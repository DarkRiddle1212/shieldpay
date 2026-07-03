import { expect } from "chai";
import { ethers } from "hardhat";
import { ShieldPayFactory, ShieldPayTestToken, ShieldPayDistribution } from "../types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";
import { fhevm } from "hardhat";

describe("ShieldPayFactory", function () {
  let factory: ShieldPayFactory;
  let testToken: ShieldPayTestToken;
  let creator: SignerWithAddress;
  let recipient: SignerWithAddress;
  let otherAccount: SignerWithAddress;

  beforeEach(async function () {
    [creator, recipient, otherAccount] = await ethers.getSigners();

    // Deploy test token
    const TestToken = await ethers.getContractFactory("ShieldPayTestToken");
    testToken = await TestToken.deploy("Test Token", "TEST");
    await testToken.waitForDeployment();

    // Deploy factory
    const Factory = await ethers.getContractFactory("ShieldPayFactory");
    factory = await Factory.deploy();
    await factory.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should deploy successfully", async function () {
      expect(await factory.getAddress()).to.be.properAddress;
    });

    it("Should have zero distributions initially", async function () {
      expect(await factory.getDistributionCount()).to.equal(0);
    });
  });

  describe("deployDistribution", function () {
    const campaignName = "Q4 2024 Airdrop";

    it("Should deploy a new distribution", async function () {
      const tokenAddress = await testToken.getAddress();
      const tx = await factory.deployDistribution(tokenAddress, campaignName);
      const receipt = await tx.wait();

      // Check event was emitted
      expect(receipt).to.not.be.null;

      // Check distribution count increased
      expect(await factory.getDistributionCount()).to.equal(1);
    });

    it("Should emit DistributionCreated event", async function () {
      const tokenAddress = await testToken.getAddress();
      
      await expect(factory.deployDistribution(tokenAddress, campaignName))
        .to.emit(factory, "DistributionCreated");
    });

    it("Should track distribution by creator", async function () {
      const tokenAddress = await testToken.getAddress();
      await factory.deployDistribution(tokenAddress, campaignName);

      const creatorDistributions = await factory.getDistributionsByCreator(creator.address);
      expect(creatorDistributions.length).to.equal(1);
    });

    it("Should mark deployed address as distribution", async function () {
      const tokenAddress = await testToken.getAddress();
      const tx = await factory.deployDistribution(tokenAddress, campaignName);
      const receipt = await tx.wait();

      // Get distribution address from event
      const event = receipt?.logs.find((log: any) => {
        try {
          return factory.interface.parseLog(log)?.name === "DistributionCreated";
        } catch {
          return false;
        }
      });

      if (event) {
        const parsedEvent = factory.interface.parseLog(event);
        const distributionAddress = parsedEvent?.args[1];
        expect(await factory.isDistribution(distributionAddress)).to.be.true;
      }
    });

    it("Should revert if token address is zero", async function () {
      await expect(
        factory.deployDistribution(ethers.ZeroAddress, campaignName)
      ).to.be.revertedWithCustomError(factory, "ZeroAddress");
    });

    it("Should revert if campaign name is empty", async function () {
      const tokenAddress = await testToken.getAddress();
      await expect(
        factory.deployDistribution(tokenAddress, "")
      ).to.be.revertedWithCustomError(factory, "EmptyCampaignName");
    });
  });

  describe("getAllDistributions", function () {
    it("Should return empty array initially", async function () {
      const distributions = await factory.getAllDistributions();
      expect(distributions.length).to.equal(0);
    });

    it("Should return all deployed distributions", async function () {
      const tokenAddress = await testToken.getAddress();
      
      await factory.deployDistribution(tokenAddress, "Campaign 1");
      await factory.deployDistribution(tokenAddress, "Campaign 2");
      await factory.deployDistribution(tokenAddress, "Campaign 3");

      const distributions = await factory.getAllDistributions();
      expect(distributions.length).to.equal(3);
    });
  });

  describe("getDistributionsByCreator", function () {
    it("Should return empty array for address with no distributions", async function () {
      const distributions = await factory.getDistributionsByCreator(otherAccount.address);
      expect(distributions.length).to.equal(0);
    });

    it("Should return only distributions by specific creator", async function () {
      const tokenAddress = await testToken.getAddress();
      
      // Creator deploys 2 distributions
      await factory.connect(creator).deployDistribution(tokenAddress, "Creator Campaign 1");
      await factory.connect(creator).deployDistribution(tokenAddress, "Creator Campaign 2");
      
      // Other account deploys 1 distribution
      await factory.connect(otherAccount).deployDistribution(tokenAddress, "Other Campaign");

      const creatorDistributions = await factory.getDistributionsByCreator(creator.address);
      const otherDistributions = await factory.getDistributionsByCreator(otherAccount.address);

      expect(creatorDistributions.length).to.equal(2);
      expect(otherDistributions.length).to.equal(1);
    });
  });

  describe("FHEVM Integration Tests", function () {
    let distribution: ShieldPayDistribution;
    let distributionAddress: string;

    beforeEach(async function () {
      // Deploy a distribution for testing FHEVM functionality
      const tokenAddress = await testToken.getAddress();
      const tx = await factory.deployDistribution(tokenAddress, "FHEVM Test Campaign");
      const receipt = await tx.wait();

      // Get distribution address from event
      const event = receipt?.logs.find((log: any) => {
        try {
          return factory.interface.parseLog(log)?.name === "DistributionCreated";
        } catch {
          return false;
        }
      });

      if (event) {
        const parsedEvent = factory.interface.parseLog(event);
        distributionAddress = parsedEvent?.args[1];
        distribution = await ethers.getContractAt("ShieldPayDistribution", distributionAddress);
      }
    });

    it("Should add encrypted recipient", async function () {
      // Create encrypted input for amount = 1000
      const input = fhevm.createEncryptedInput(distributionAddress, creator.address);
      input.add64(1000);
      const encryptedInput = await input.encrypt();

      // Add recipient with encrypted amount
      const tx = await distribution.addRecipient(
        recipient.address,
        encryptedInput.handles[0],
        encryptedInput.inputProof
      );
      await tx.wait();

      // Verify recipient was added
      expect(await distribution.isRecipient(recipient.address)).to.be.true;
      expect(await distribution.totalRecipients()).to.equal(1);
    });

    it("Should add multiple encrypted recipients in batch", async function () {
      // Create encrypted inputs
      const input1 = fhevm.createEncryptedInput(distributionAddress, creator.address);
      input1.add64(1000);
      const encryptedInput1 = await input1.encrypt();

      const input2 = fhevm.createEncryptedInput(distributionAddress, creator.address);
      input2.add64(2000);
      const encryptedInput2 = await input2.encrypt();

      const recipients = [recipient.address, otherAccount.address];
      const encryptedAmounts = [encryptedInput1.handles[0], encryptedInput2.handles[0]];
      const inputProofs = [encryptedInput1.inputProof, encryptedInput2.inputProof];

      // Add recipients in batch
      const tx = await distribution.addRecipientsBatch(recipients, encryptedAmounts, inputProofs);
      await tx.wait();

      // Verify recipients were added
      expect(await distribution.isRecipient(recipient.address)).to.be.true;
      expect(await distribution.isRecipient(otherAccount.address)).to.be.true;
      expect(await distribution.totalRecipients()).to.equal(2);
    });

    it("Should allow recipient to view encrypted allocation", async function () {
      // Add recipient first
      const input = fhevm.createEncryptedInput(distributionAddress, creator.address);
      input.add64(1500);
      const encryptedInput = await input.encrypt();

      await distribution.addRecipient(
        recipient.address,
        encryptedInput.handles[0],
        encryptedInput.inputProof
      );

      // Recipient should be able to view their allocation (encrypted)
      const allocation = await distribution.connect(recipient).viewMyAllocation();
      expect(allocation).to.not.equal(ethers.ZeroHash);
    });

    it("Should prevent duplicate recipients", async function () {
      // Add recipient first time
      const input1 = fhevm.createEncryptedInput(distributionAddress, creator.address);
      input1.add64(1000);
      const encryptedInput1 = await input1.encrypt();

      await distribution.addRecipient(
        recipient.address,
        encryptedInput1.handles[0],
        encryptedInput1.inputProof
      );

      // Try to add same recipient again
      const input2 = fhevm.createEncryptedInput(distributionAddress, creator.address);
      input2.add64(2000);
      const encryptedInput2 = await input2.encrypt();

      await expect(
        distribution.addRecipient(
          recipient.address,
          encryptedInput2.handles[0],
          encryptedInput2.inputProof
        )
      ).to.be.revertedWithCustomError(distribution, "DuplicateRecipient");
    });

    it("Should finalize distribution and enable claims", async function () {
      // Add recipient
      const input = fhevm.createEncryptedInput(distributionAddress, creator.address);
      input.add64(1000);
      const encryptedInput = await input.encrypt();

      await distribution.addRecipient(
        recipient.address,
        encryptedInput.handles[0],
        encryptedInput.inputProof
      );

      // Finalize distribution
      await distribution.finalizeDistribution();

      const campaignInfo = await distribution.getCampaignInfo();
      expect(campaignInfo.campaignFinalized).to.be.true;
    });

    it("Should prevent adding recipients after finalization", async function () {
      // Finalize first
      await distribution.finalizeDistribution();

      // Try to add recipient after finalization
      const input = fhevm.createEncryptedInput(distributionAddress, creator.address);
      input.add64(1000);
      const encryptedInput = await input.encrypt();

      await expect(
        distribution.addRecipient(
          recipient.address,
          encryptedInput.handles[0],
          encryptedInput.inputProof
        )
      ).to.be.revertedWithCustomError(distribution, "AlreadyFinalized");
    });
  });

  describe("Multiple distributions", function () {
    it("Should handle multiple distributions correctly", async function () {
      const tokenAddress = await testToken.getAddress();
      
      const campaigns = ["Q1 Airdrop", "Q2 Airdrop", "Q3 Airdrop"];
      
      for (const campaign of campaigns) {
        await factory.deployDistribution(tokenAddress, campaign);
      }

      expect(await factory.getDistributionCount()).to.equal(campaigns.length);
      
      const allDistributions = await factory.getAllDistributions();
      expect(allDistributions.length).to.equal(campaigns.length);
    });
  });
});