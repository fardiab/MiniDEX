// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
// Both test tokens use OpenZeppelin’s default of 18 decimals.
contract TestToken is ERC20 {
    constructor(string memory symbol_) ERC20(symbol_, symbol_) {
        _mint(msg.sender, 1_000_000 ether);
    }
}
