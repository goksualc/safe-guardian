// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import { BaseGuard } from "@safe-global/safe-contracts/contracts/base/GuardManager.sol";
import { Enum } from "@safe-global/safe-contracts/contracts/common/Enum.sol";

contract SafeGuardian is BaseGuard {
    address public owner;
    address public dedicatedMsgSender; // Gelato task'ının msg.sender'ı
    bool    public paused;
    uint256 public maxTransfer; // 0 = limit kapalı
    mapping(address => bool) public allowlist;
    mapping(address => bool) public blocklist;

    error NotOwner();
    error NotAuth();
    error GuardianPaused();
    error DelegatecallBlocked();
    error RecipientBlocked();
    error AmountExceedsLimit();

    event Paused(bool value, string reason);

    constructor(address _owner) { owner = _owner; }

    modifier onlyOwner() { if (msg.sender != owner) revert NotOwner(); _; }
    modifier onlyGuardianCaller() {
        if (msg.sender != dedicatedMsgSender && msg.sender != owner) revert NotAuth();
        _;
    }

    function setDedicatedMsgSender(address d) external onlyOwner { dedicatedMsgSender = d; }
    function setMaxTransfer(uint256 weiAmount) external onlyOwner { maxTransfer = weiAmount; }
    function setAllow(address a, bool v) external onlyOwner { allowlist[a] = v; }
    function setBlock(address a, bool v) external onlyOwner { blocklist[a] = v; }

    function setPaused(bool value, string calldata reason) external onlyGuardianCaller {
        paused = value;
        emit Paused(value, reason);
    }

        address to,
        uint256 value,
        bytes memory /*data*/,
        Enum.Operation operation,
        uint256 /*safeTxGas*/,
        uint256 /*baseGas*/,
        uint256 /*gasPrice*/,
        address /*gasToken*/,
        address payable /*refundReceiver*/,
        bytes memory /*signatures*/,
        address /*msgSender*/
    ) external view {
        if (paused) revert GuardianPaused();
        if (operation == Enum.Operation.DelegateCall) revert DelegatecallBlocked();
        if (blocklist[to]) revert RecipientBlocked();
        if (maxTransfer > 0 && value > maxTransfer && !allowlist[to]) revert AmountExceedsLimit();
    }

    function checkAfterExecution(bytes32 /*txHash*/, bool /*success*/) external view {}
}
