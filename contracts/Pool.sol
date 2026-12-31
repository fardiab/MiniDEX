// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/utils/math/Math.sol";

import "./TestToken.sol";

contract Pool is ERC20 {
    TestToken public immutable a;
    TestToken public immutable b;
    event Swap(
        address indexed trader,
        bool sellA,
        uint amountIn,
        uint amountOut
    );

    constructor(
        TestToken first,
        TestToken second
    ) ERC20("MiniDEX share", "LP") {
        require(first != second);
        a = first;
        b = second;
    }

    function reserves() public view returns (uint, uint) {
        return (a.balanceOf(address(this)), b.balanceOf(address(this)));
    }

    // İstifadəçi maksimum məbləğləri seçir. Artıq token hesabında qalır.
    function add(uint maxA, uint maxB, uint minShares) external {
        (uint x, uint y) = reserves();
        uint s = totalSupply();
        uint shares = s == 0
            ? Math.sqrt(maxA * maxB)
            : Math.min((maxA * s) / x, (maxB * s) / y);
        require(shares > 0 && shares >= minShares, "shares");
        uint da = s == 0 ? maxA : Math.ceilDiv(shares * x, s);
        uint db = s == 0 ? maxB : Math.ceilDiv(shares * y, s);
        require(a.transferFrom(msg.sender, address(this), da));
        require(b.transferFrom(msg.sender, address(this), db));
        _mint(msg.sender, shares);
    }

    function remove(uint shares, uint minA, uint minB) external {
        (uint x, uint y) = reserves();
        uint da = (shares * x) / totalSupply();
        uint db = (shares * y) / totalSupply();
        require(da > 0 && db > 0 && da >= minA && db >= minB, "minimum");
        _burn(msg.sender, shares);
        require(a.transfer(msg.sender, da));
        require(b.transfer(msg.sender, db));
    }

    function quote(bool sellA, uint amount) public view returns (uint) {
        (uint x, uint y) = reserves();
        if (!sellA) (x, y) = (y, x);
        require(amount > 0 && x > 0 && y > 0 && totalSupply() > 0, "empty");
        // 0.3% hovuzda qalır. Hesablamaya məbləğin 99.7%-i daxil olur.
        uint effective = amount * 997;
        return (effective * y) / (1000 * x + effective);
    }

    function swap(bool sellA, uint amount, uint minimum) external {
        uint out = quote(sellA, amount);
        require(out > 0 && out >= minimum, "minimum");
        (TestToken input, TestToken output) = sellA ? (a, b) : (b, a);
        require(input.transferFrom(msg.sender, address(this), amount));
        require(output.transfer(msg.sender, out));
        emit Swap(msg.sender, sellA, amount, out);
    }
}
