// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import { FHE, externalEuint64, euint64 } from "@fhevm/solidity/lib/FHE.sol";
import { ZamaEthereumConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

/**
 * @title ShieldPayDistribution
 * @notice Confidential token distribution contract where recipient amounts are encrypted
 * @dev One instance deployed per distribution campaign using FHEVM for encrypted amounts
 */

// Interface for confidential token (ERC-7984 pattern)
interface IERC7984 {
    function confidentialTransfer(address to, euint64 amount) external returns (bool);
    function balanceOf(address account) external view returns (euint64);
}

contract ShieldPayDistribution is ZamaEthereumConfig {
    // ============ State Variables ============

    string public campaignName;
    address public immutable token;          // ERC-7984 confidential token
    address public immutable creator;        // Campaign creator
    address public auditor;                  // Optional compliance auditor
    
    bool public isFinalized;                 // Campaign finalized, no more recipients
    uint256 public createdAt;               // Deployment timestamp
    
    uint256 public totalRecipients;         // Total number of recipients added
    uint256 public claimedCount;            // Number of recipients who have claimed
    
    // Encrypted allocations per recipient
    mapping(address => euint64) private allocations;
    mapping(address => bool) public hasClaimed;
    address[] private recipientList;
    
    // ============ Events ============

    event RecipientAdded(address indexed recipient, uint256 timestamp);
    event DistributionFinalized(uint256 timestamp);
    event Claimed(address indexed recipient, uint256 timestamp);
    event AuditorSet(address indexed auditor, uint256 timestamp);
    event AuditRequested(address indexed auditor, address indexed recipient, uint256 timestamp);

    // ============ Errors ============

    error OnlyCreator();
    error OnlyAuditor();
    error OnlyRecipient();
    error AlreadyFinalized();
    error NotFinalized();
    error AlreadyClaimed();
    error NotEligible();
    error ZeroAddress();
    error DuplicateRecipient();
    error InvalidArrayLengths();

    // ============ Modifiers ============

    modifier onlyCreator() {
        if (msg.sender != creator) revert OnlyCreator();
        _;
    }

    modifier onlyAuditor() {
        if (msg.sender != auditor) revert OnlyAuditor();
        _;
    }

    modifier notFinalized() {
        if (isFinalized) revert AlreadyFinalized();
        _;
    }

    modifier finalized() {
        if (!isFinalized) revert NotFinalized();
        _;
    }

    // ============ Constructor ============

    constructor(
        address _token,
        string memory _campaignName,
        address _creator
    ) {
        if (_token == address(0)) revert ZeroAddress();
        if (_creator == address(0)) revert ZeroAddress();
        
        token = _token;
        campaignName = _campaignName;
        creator = _creator;
        createdAt = block.timestamp;
    }

    // ============ Admin Functions ============

    /**
     * @notice Add a single recipient with encrypted allocation
     * @param recipient Address of the recipient
     * @param encryptedAmount Encrypted amount (externalEuint64 from client)
     * @param inputProof Zero-knowledge proof for the encrypted input
     */
    function addRecipient(
        address recipient,
        externalEuint64 encryptedAmount,
        bytes calldata inputProof
    ) external onlyCreator notFinalized {
        if (recipient == address(0)) revert ZeroAddress();
        if (FHE.isInitialized(allocations[recipient])) revert DuplicateRecipient();
        
        // Convert external encrypted input to euint64 and validate with proof
        euint64 amount = FHE.fromExternal(encryptedAmount, inputProof);
        allocations[recipient] = amount;
        
        // Grant FHE permissions
        FHE.allowThis(amount);
        FHE.allow(amount, recipient);
        
        recipientList.push(recipient);
        totalRecipients++;
        
        emit RecipientAdded(recipient, block.timestamp);
    }

    /**
     * @notice Add multiple recipients with encrypted allocations in batch
     * @param recipients Array of recipient addresses
     * @param encryptedAmounts Array of encrypted amounts (externalEuint64[])
     * @param inputProofs Array of input proofs for validation
     */
    function addRecipientsBatch(
        address[] calldata recipients,
        externalEuint64[] calldata encryptedAmounts,
        bytes[] calldata inputProofs
    ) external onlyCreator notFinalized {
        uint256 length = recipients.length;
        if (length != encryptedAmounts.length || length != inputProofs.length) {
            revert InvalidArrayLengths();
        }
        
        for (uint256 i = 0; i < length; i++) {
            address recipient = recipients[i];
            if (recipient == address(0)) revert ZeroAddress();
            if (FHE.isInitialized(allocations[recipient])) revert DuplicateRecipient();
            
            // Convert external encrypted input to euint64 and validate with proof
            euint64 amount = FHE.fromExternal(encryptedAmounts[i], inputProofs[i]);
            allocations[recipient] = amount;
            
            // Grant FHE permissions for each recipient
            FHE.allowThis(amount);
            FHE.allow(amount, recipient);
            
            recipientList.push(recipient);
            totalRecipients++;
            
            emit RecipientAdded(recipient, block.timestamp);
        }
    }

    /**
     * @notice Finalize the distribution - no more recipients can be added
     */
    function finalizeDistribution() external onlyCreator notFinalized {
        isFinalized = true;
        emit DistributionFinalized(block.timestamp);
    }

    /**
     * @notice Set or update the auditor address for compliance
     * @param _auditor Address of the auditor (use address(0) to remove)
     */
    function setAuditor(address _auditor) external onlyCreator {
        auditor = _auditor;
        emit AuditorSet(_auditor, block.timestamp);
    }

    // ============ Recipient Functions ============

    /**
     * @notice Claim allocated tokens (must be finalized first)
     */
    function claim() external finalized {
        if (!FHE.isInitialized(allocations[msg.sender])) revert NotEligible();
        if (hasClaimed[msg.sender]) revert AlreadyClaimed();
        
        hasClaimed[msg.sender] = true;
        claimedCount++;
        
        // Transfer encrypted allocation to recipient
        euint64 allocation = allocations[msg.sender];
        FHE.allow(allocation, msg.sender);
        IERC7984(token).confidentialTransfer(msg.sender, allocation);
        
        emit Claimed(msg.sender, block.timestamp);
    }

    /**
     * @notice View own allocation (returns encrypted value for reencryption)
     * @return Encrypted allocation amount (euint64)
     */
    function viewMyAllocation() external view returns (euint64) {
        if (!FHE.isInitialized(allocations[msg.sender])) revert NotEligible();
        return allocations[msg.sender];
    }

    /**
     * @notice Check if an address has claimed
     * @param recipient Address to check
     * @return True if claimed, false otherwise
     */
    function getClaimStatus(address recipient) external view returns (bool) {
        return hasClaimed[recipient];
    }

    // ============ Auditor Functions ============

    /**
     * @notice Request audit reencryption for a specific recipient (auditor only)
     * @param recipient Address of the recipient to audit
     * @return Encrypted allocation with ACL permission for auditor (euint64)
     */
    function requestAuditReencrypt(address recipient) external onlyAuditor returns (euint64) {
        if (!FHE.isInitialized(allocations[recipient])) revert NotEligible();
        
        // Grant auditor permission to reencrypt this allocation
        euint64 allocation = allocations[recipient];
        FHE.allow(allocation, auditor);
        
        emit AuditRequested(auditor, recipient, block.timestamp);
        return allocation;
    }

    // ============ View Functions ============

    /**
     * @notice Get campaign information
     */
    function getCampaignInfo() external view returns (
        string memory name,
        address tokenAddress,
        address creatorAddress,
        address auditorAddress,
        uint256 total,
        uint256 claimed,
        bool campaignFinalized,
        uint256 timestamp
    ) {
        return (
            campaignName,
            token,
            creator,
            auditor,
            totalRecipients,
            claimedCount,
            isFinalized,
            createdAt
        );
    }

    /**
     * @notice Check if an address is a recipient
     * @param addr Address to check
     * @return True if address is a recipient
     */
    function isRecipient(address addr) external view returns (bool) {
        return FHE.isInitialized(allocations[addr]);
    }

    /**
     * @notice Get all recipient addresses
     * @return Array of recipient addresses
     */
    function getRecipients() external view returns (address[] memory) {
        return recipientList;
    }
}
