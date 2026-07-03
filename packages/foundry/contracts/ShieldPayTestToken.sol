// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import { FHE, externalEuint64, euint64, ebool } from "@fhevm/solidity/lib/FHE.sol";
import { ZamaEthereumConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

/**
 * @title ShieldPayTestToken
 * @notice Mock ERC-7984-style confidential token for testing ShieldPay platform
 * @dev Simplified implementation with encrypted balances for testnet demonstrations
 */
contract ShieldPayTestToken is ZamaEthereumConfig {
    string private _name;
    string private _symbol;
    
    // Encrypted balances per account
    mapping(address => euint64) private _balances;
    euint64 private _totalSupply;

    event Transfer(address indexed from, address indexed to);
    event Minted(address indexed to);
    event Burned(address indexed from);

    error InsufficientBalance();
    error ZeroAddress();

    constructor(string memory name_, string memory symbol_) {
        _name = name_;
        _symbol = symbol_;
        _totalSupply = FHE.asEuint64(0);
    }

    function name() public view returns (string memory) {
        return _name;
    }

    function symbol() public view returns (string memory) {
        return _symbol;
    }

    /**
     * @notice Get encrypted total supply
     * @return Encrypted total supply (euint64)
     */
    function totalSupply() public view returns (euint64) {
        return _totalSupply;
    }

    /**
     * @notice Get encrypted balance of an account
     * @param account Address to query
     * @return Encrypted balance (euint64)
     */
    function balanceOf(address account) public view returns (euint64) {
        return _balances[account];
    }

    /**
     * @notice Mint encrypted tokens (for testing)
     * @param to Address to mint to
     * @param encryptedAmount Encrypted amount (externalEuint64 from client)
     * @param inputProof Zero-knowledge proof for the encrypted input
     */
    function mint(
        address to,
        externalEuint64 encryptedAmount,
        bytes calldata inputProof
    ) external {
        if (to == address(0)) revert ZeroAddress();
        
        // Convert external encrypted input to euint64 and validate
        euint64 amount = FHE.fromExternal(encryptedAmount, inputProof);
        
        // Update balance
        if (FHE.isInitialized(_balances[to])) {
            _balances[to] = FHE.add(_balances[to], amount);
        } else {
            _balances[to] = amount;
        }
        
        // Update total supply
        _totalSupply = FHE.add(_totalSupply, amount);
        
        // Grant FHE permissions
        FHE.allowThis(_balances[to]);
        FHE.allow(_balances[to], to);
        
        emit Minted(to);
        emit Transfer(address(0), to);
    }

    /**
     * @notice Mint plaintext amount (automatically encrypted) for easier testing
     * @param to Address to mint to
     * @param amount Plaintext amount (will be encrypted automatically)
     */
    function mintPlaintext(address to, uint64 amount) external {
        if (to == address(0)) revert ZeroAddress();
        
        // Convert plaintext to encrypted euint64
        euint64 encryptedAmount = FHE.asEuint64(amount);
        
        // Update balance
        if (FHE.isInitialized(_balances[to])) {
            _balances[to] = FHE.add(_balances[to], encryptedAmount);
        } else {
            _balances[to] = encryptedAmount;
        }
        
        // Update total supply
        _totalSupply = FHE.add(_totalSupply, encryptedAmount);
        
        // Grant FHE permissions
        FHE.allowThis(_balances[to]);
        FHE.allow(_balances[to], to);
        
        emit Minted(to);
        emit Transfer(address(0), to);
    }

    /**
     * @notice Confidential transfer (ERC-7984 pattern)
     * @param to Address to transfer to
     * @param amount Encrypted amount to transfer (euint64)
     * @return True if successful
     */
    function confidentialTransfer(address to, euint64 amount) external returns (bool) {
        if (to == address(0)) revert ZeroAddress();
        if (!FHE.isInitialized(_balances[msg.sender])) revert InsufficientBalance();
        
        // Check if sender has sufficient balance (encrypted comparison)
        ebool hasSufficientBalance = FHE.ge(_balances[msg.sender], amount);
        
        // Subtract from sender
        _balances[msg.sender] = FHE.select(
            hasSufficientBalance,
            FHE.sub(_balances[msg.sender], amount),
            _balances[msg.sender]
        );
        
        // Add to recipient
        if (FHE.isInitialized(_balances[to])) {
            _balances[to] = FHE.select(
                hasSufficientBalance,
                FHE.add(_balances[to], amount),
                _balances[to]
            );
        } else {
            _balances[to] = FHE.select(
                hasSufficientBalance,
                amount,
                FHE.asEuint64(0)
            );
        }
        
        // Grant FHE permissions
        FHE.allowThis(_balances[msg.sender]);
        FHE.allow(_balances[msg.sender], msg.sender);
        FHE.allowThis(_balances[to]);
        FHE.allow(_balances[to], to);
        
        emit Transfer(msg.sender, to);
        return true;
    }

    /**
     * @notice Burn encrypted tokens
     * @param encryptedAmount Encrypted amount to burn (externalEuint64)
     * @param inputProof Zero-knowledge proof for the encrypted input
     */
    function burn(
        externalEuint64 encryptedAmount,
        bytes calldata inputProof
    ) external {
        // Convert external encrypted input to euint64 and validate
        euint64 amount = FHE.fromExternal(encryptedAmount, inputProof);
        
        if (!FHE.isInitialized(_balances[msg.sender])) revert InsufficientBalance();
        
        // Check if sender has sufficient balance (encrypted comparison)
        ebool hasSufficientBalance = FHE.ge(_balances[msg.sender], amount);
        
        // Subtract from sender only if sufficient balance
        _balances[msg.sender] = FHE.select(
            hasSufficientBalance,
            FHE.sub(_balances[msg.sender], amount),
            _balances[msg.sender]
        );
        
        // Subtract from total supply
        _totalSupply = FHE.select(
            hasSufficientBalance,
            FHE.sub(_totalSupply, amount),
            _totalSupply
        );
        
        // Grant FHE permission
        FHE.allowThis(_balances[msg.sender]);
        FHE.allow(_balances[msg.sender], msg.sender);
        
        emit Burned(msg.sender);
        emit Transfer(msg.sender, address(0));
    }

    /**
     * @notice Get token info
     * @return Token name and symbol
     */
    function getInfo() external view returns (string memory, string memory) {
        return (_name, _symbol);
    }
}
