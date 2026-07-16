// SPDX-License-Identifier: MIT
pragma solidity 0.8.27;

/// @notice Test-only stand-in for EncryptedERC so escrow logic can be unit tested
/// without generating real zk-SNARK proofs. Never deploy this to a live network.
contract MockEncryptedERC {
    event MockTransfer(address indexed from, address indexed to);

    function transferFrom(address from, address to, bytes calldata, bytes calldata) external returns (bool) {
        emit MockTransfer(from, to);
        return true;
    }
}
