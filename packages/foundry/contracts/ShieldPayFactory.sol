// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import "./ShieldPayDistribution.sol";

/**
 * @title ShieldPayFactory
 * @notice Factory contract for deploying ShieldPayDistribution campaigns
 * @dev Tracks all deployed distributions and provides discovery functions
 */
contract ShieldPayFactory {
    // ============ State Variables ============

    address[] private allDistributions;
    mapping(address => address[]) private distributionsByCreator;
    mapping(address => bool) public isDistribution;

    // ============ Events ============

    event DistributionCreated(
        address indexed creator,
        address indexed distributionAddress,
        address indexed token,
        string campaignName,
        uint256 timestamp
    );

    // ============ Errors ============

    error ZeroAddress();
    error EmptyCampaignName();

    // ============ Functions ============

    /**
     * @notice Deploy a new ShieldPay distribution campaign
     * @param tokenAddress ERC-7984 confidential token address
     * @param campaignName Name of the distribution campaign
     * @return Address of the deployed ShieldPayDistribution contract
     */
    function deployDistribution(
        address tokenAddress,
        string memory campaignName
    ) external returns (address) {
        if (tokenAddress == address(0)) revert ZeroAddress();
        if (bytes(campaignName).length == 0) revert EmptyCampaignName();

        // Deploy new distribution contract
        ShieldPayDistribution distribution = new ShieldPayDistribution(
            tokenAddress,
            campaignName,
            msg.sender
        );

        address distributionAddress = address(distribution);

        // Track the distribution
        allDistributions.push(distributionAddress);
        distributionsByCreator[msg.sender].push(distributionAddress);
        isDistribution[distributionAddress] = true;

        emit DistributionCreated(
            msg.sender,
            distributionAddress,
            tokenAddress,
            campaignName,
            block.timestamp
        );

        return distributionAddress;
    }

    /**
     * @notice Get all deployed distributions
     * @return Array of all distribution addresses
     */
    function getAllDistributions() external view returns (address[] memory) {
        return allDistributions;
    }

    /**
     * @notice Get distributions created by a specific address
     * @param creator Address of the creator
     * @return Array of distribution addresses created by the creator
     */
    function getDistributionsByCreator(address creator) external view returns (address[] memory) {
        return distributionsByCreator[creator];
    }

    /**
     * @notice Get total number of distributions deployed
     * @return Total count of distributions
     */
    function getDistributionCount() external view returns (uint256) {
        return allDistributions.length;
    }
}
