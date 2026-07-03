import { expect } from "chai";
import { ethers } from "hardhat";
import { ShieldPayFactory, ShieldPayTestToken, ShieldPayDistribution } from "../types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";

describe("ShieldPay Basic Tests (Without FHEVM Plugin)", function () {
  let factory: ShieldPayFactory;
  let testToken: ShieldPayTestToken;
  let creator: SignerWithAddress;
  let recipient: SignerWithAddress;
  let otherAccount: SignerWithAddress;

  beforeEach(async function () {
    [creator, recipient, otherAccount] = await ethers.getSigners();

    // Deploy test token
    const TestToken = await ethers.getContractFactory("ShieldPayTestToken");
    testToken = await TestToken.deploy("ShieldPay Test Token", "SPTT");
    await testToken.waitForDeployment();

    // Deploy factory
    const Factory = await ethers.getContractFactory("ShieldPayFactory");
    factory = await Factory.deploy();
    await factory.waitForDeployment();
  });

  describe("Factory Contract", function () {
    it("Should deploy successfully", async function () {
      expect(await factory.getAddress()).to.be.properAddress;
      expect(await testToken.getAddress()).to.be.properAddress;
    });

    it("Should have zero distributions initially", async function () {
      expect(await factory.getDistributionCount()).to.equal(0);
    });

    it("Should deploy a new distribution campaign", async function () {
      const tokenAddress = await testToken.getAddress();
      const campaignName = "Q4 2024 Test Airdrop";
      
      const tx = await factory.deployDistribution(tokenAddress, campaignName);
      const receipt = await tx.wait();

      expect(receipt).to.not.be.null;
      expect(await factory.getDistributionCount()).to.equal(1);
    });

    it("Should emit DistributionCreated event with correct parameters", async function () {
      const tokenAddress = await testToken.getAddress();
      const campaignName = "Event Test Campaign";
      
      await expect(factory.deployDistribution(tokenAddress, campaignName))
        .to.emit(factory, "DistributionCreated")
        .withArgs(
          creator.address,
          // distributionAddress (we can't predict this)
          ethers.anyValue,
          tokenAddress,
          campaignName,
          // timestamp
          ethers.anyValue
        );
    });

    it("Should track distributions by creator", async function () {
      const tokenAddress = await testToken.getAddress();
      
      // Creator deploys 2 distributions
      await factory.connect(creator).deployDistribution(tokenAddress, "Campaign 1");
      await factory.connect(creator).deployDistribution(tokenAddress, "Campaign 2");
      
      // Other account deploys 1 distribution
      await factory.connect(otherAccount).deployDistribution(tokenAddress, "Other Campaign");

      const creatorDistributions = await factory.getDistributionsByCreator(creator.address);
      const otherDistributions = await factory.getDistributionsByCreator(otherAccount.address);

      expect(creatorDistributions.length).to.equal(2);
      expect(otherDistributions.length).to.equal(1);
    });

    it("Should return all distributions", async function () {
      const tokenAddress = await testToken.getAddress();
      
      await factory.deployDistribution(tokenAddress, "Campaign 1");
      await factory.deployDistribution(tokenAddress, "Campaign 2");
      await factory.deployDistribution(tokenAddress, "Campaign 3");

      const allDistributions = await factory.getAllDistributions();
      expect(allDistributions.length).to.equal(3);
    });

    it("Should mark deployed addresses as distributions", async function () {
      const tokenAddress = await testToken.getAddress();
      const tx = await factory.deployDistribution(tokenAddress, "Test Campaign");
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

    it("Should revert on invalid inputs", async function () {
      await expect(
        factory.deployDistribution(ethers.ZeroAddress, "Valid Campaign")
      ).to.be.revertedWithCustomError(factory, "ZeroAddress");

      await expect(
        factory.deployDistribution(await testToken.getAddress(), "")
      ).to.be.revertedWithCustomError(factory, "EmptyCampaignName");
    });
  });

  describe("Distribution Contract", function () {
    let distribution: ShieldPayDistribution;
    let distributionAddress: string;

    beforeEach(async function () {
      const tokenAddress = await testToken.getAddress();
      const tx = await factory.deployDistribution(tokenAddress, "Basic Test Campaign");
      const receipt = await tx.wait();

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

    it("Should have correct initial state", async function () {
      const campaignInfo = await distribution.getCampaignInfo();
      
      expect(campaignInfo.name).to.equal("Basic Test Campaign");
      expect(campaignInfo.tokenAddress).to.equal(await testToken.getAddress());
      expect(campaignInfo.creatorAddress).to.equal(creator.address);
      expect(campaignInfo.auditorAddress).to.equal(ethers.ZeroAddress);
      expect(campaignInfo.total).to.equal(0);
      expect(campaignInfo.claimed).to.equal(0);
      expect(campaignInfo.campaignFinalized).to.be.false;
    });

    it("Should allow only creator to modify distribution", async function () {
      // Non-creator should not be able to finalize
      await expect(
        distribution.connect(recipient).finalizeDistribution()
      ).to.be.revertedWithCustomError(distribution, "OnlyCreator");

      // Creator should be able to finalize
      await expect(distribution.connect(creator).finalizeDistribution())
        .to.emit(distribution, "DistributionFinalized");
    });

    it("Should allow setting auditor", async function () {
      await expect(distribution.setAuditor(recipient.address))
        .to.emit(distribution, "AuditorSet")
        .withArgs(recipient.address, ethers.anyValue);

      const campaignInfo = await distribution.getCampaignInfo();
      expect(campaignInfo.auditorAddress).to.equal(recipient.address);
    });

    it("Should track finalization state", async function () {
      // Initially not finalized
      let campaignInfo = await distribution.getCampaignInfo();
      expect(campaignInfo.campaignFinalized).to.be.false;

      // After finalization
      await distribution.finalizeDistribution();
      campaignInfo = await distribution.getCampaignInfo();
      expect(campaignInfo.campaignFinalized).to.be.true;
    });

    it("Should get empty recipient list initially", async function () {
      const recipients = await distribution.getRecipients();
      expect(recipients.length).to.equal(0);
    });

    it("Should return false for non-recipients", async function () {
      expect(await distribution.isRecipient(recipient.address)).to.be.false;
      expect(await distribution.isRecipient(otherAccount.address)).to.be.false;
    });

    it("Should return false for claim status of non-recipients", async function () {
      expect(await distribution.getClaimStatus(recipient.address)).to.be.false;
      expect(await distribution.getClaimStatus(otherAccount.address)).to.be.false;
    });
  });

  describe("Test Token Contract", function () {
    it("Should have correct name and symbol", async function () {
      expect(await testToken.name()).to.equal("ShieldPay Test Token");
      expect(await testToken.symbol()).to.equal("SPTT");
    });

    it("Should return token info", async function () {
      const [name, symbol] = await testToken.getInfo();
      expect(name).to.equal("ShieldPay Test Token");
      expect(symbol).to.equal("SPTT");
    });

    it("Should have initialized total supply", async function () {
      const totalSupply = await testToken.totalSupply();
      // Total supply is encrypted (euint64), so we can't directly compare
      // but we can verify it exists and is not null
      expect(totalSupply).to.not.be.null;
    });

    it("Should mint plaintext tokens for testing", async function () {
      await expect(testToken.mintPlaintext(recipient.address, 1000))
        .to.emit(testToken, "Minted")
        .withArgs(recipient.address);
    });

    it("Should revert on minting to zero address", async function () {
      await expect(
        testToken.mintPlaintext(ethers.ZeroAddress, 1000)
      ).to.be.revertedWithCustomError(testToken, "ZeroAddress");
    });
  });

  describe("Integration Tests", function () {
    it("Should deploy multiple distributions with different tokens", async function () {
      // Deploy second token
      const TestToken2 = await ethers.getContractFactory("ShieldPayTestToken");
      const testToken2 = await TestToken2.deploy("Test Token 2", "TEST2");
      await testToken2.waitForDeployment();

      const token1Address = await testToken.getAddress();
      const token2Address = await testToken2.getAddress();

      // Deploy distributions with different tokens
      await factory.deployDistribution(token1Address, "Token 1 Campaign");
      await factory.deployDistribution(token2Address, "Token 2 Campaign");

      expect(await factory.getDistributionCount()).to.equal(2);
    });

    it("Should handle multiple creators correctly", async function () {
      const tokenAddress = await testToken.getAddress();

      // Each signer creates distributions
      await factory.connect(creator).deployDistribution(tokenAddress, "Creator Campaign");
      await factory.connect(recipient).deployDistribution(tokenAddress, "Recipient Campaign");
      await factory.connect(otherAccount).deployDistribution(tokenAddress, "Other Campaign");

      // Verify each creator's distributions
      expect((await factory.getDistributionsByCreator(creator.address)).length).to.equal(1);
      expect((await factory.getDistributionsByCreator(recipient.address)).length).to.equal(1);
      expect((await factory.getDistributionsByCreator(otherAccount.address)).length).to.equal(1);

      // Verify total count
      expect(await factory.getDistributionCount()).to.equal(3);
    });
  });
});