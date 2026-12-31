# MiniDEX

MiniDEX is a local decentralized exchange for exploring how automated market makers work. Swap two ERC-20 test tokens, add liquidity, and watch how each trade changes the pool price and the value of your share.

The React and TypeScript interface uses ethers.js to call Solidity contracts on an in-memory Hardhat network. The default demo account comes funded, so you can try the exchange without a wallet extension.

> **Local demo only.** The contracts are unaudited. Both tokens are simulated assets with no monetary value. Never use real funds or production wallet keys.

## Run locally

Use Node.js 24 and npm. From a terminal, run

```sh
git clone https://github.com/fardiab/MiniDEX.git
cd MiniDEX
npm ci
npm start
```

Open [MiniDEX](http://127.0.0.1:5173/) in your browser. The startup script compiles the contracts, starts Hardhat, deploys the tokens and pool, seeds the balances, and starts Vite.

| Starting balances | tETH | tUSDT |
| --- | ---: | ---: |
| Liquidity pool | 10 | 30,000 |
| Demo account | 5 | 15,000 |

Press **Ctrl+C** to stop both servers. Restarting creates a fresh blockchain. Reloading the browser keeps the current balances.

## Try a swap

In **Swap**, enter **1 tETH**. The initial spot price is 3,000 tUSDT per tETH, but the quote is approximately **2,719.83 tUSDT**. The trade changes the reserve ratio, and the pool retains a 0.3% fee.

The pool uses a constant-product formula. For a trade with input reserve `x` and output reserve `y`, only 99.7% of the input counts toward the quote.

```text
effective input = 1 × 0.997 = 0.997 tETH
output          = y × effective input / (x + effective input)
                = 30,000 × 0.997 / (10 + 0.997)
                ≈ 2,719.832682 tUSDT
```

Select **Swap tokens**. The interface requests token approval and submits the swap with a 0.5% slippage tolerance. If the output falls below the minimum, the swap reverts.

The pool now holds 11 tETH and approximately 27,280.17 tUSDT. The new spot price is about 2,480.02 tUSDT per tETH. **Recent swaps** shows the five latest trades from contract events.

## Provide liquidity

Start with a fresh pool. In **Add liquidity**, deposit 1 tETH and 3,000 tUSDT. You now own about **9.09%** of the pool. LP tokens represent that share. If your deposits do not match the current reserve ratio, the unused tokens stay in your account.

Use **Remove liquidity** to redeem your entire share of both reserves. Try swapping between deposit and withdrawal to see how the token amounts change.

## Project map

| File | Responsibility |
| --- | --- |
| [Pool.sol](contracts/Pool.sol) | Quotes, swaps, reserves, LP shares and withdrawals |
| [TestToken.sol](contracts/TestToken.sol) | OpenZeppelin ERC-20 implementation used for both test assets |
| [start.cjs](scripts/start.cjs) | Local RPC and Vite servers, generated contract addresses |
| [seed.cjs](scripts/seed.cjs) | Contract deployment, initial liquidity and demo balances |
| [chain.ts](src/chain.ts) | Provider, signer and contract connections |
| [main.tsx](src/main.tsx) | Trading interface, balances and swap history |
| [pool.cjs](test/pool.cjs) | Contract tests for pricing, swaps, limits and liquidity |

## Development

| Command | Purpose |
| --- | --- |
| `npm test` | Run contract tests on an isolated Hardhat network |
| `npm run build` | Compile contracts, check TypeScript and bundle the frontend |
| `npm run format` | Format the source files with Prettier |

The frontend needs a running local RPC and the addresses generated in `public/local.json` by `npm start`. The static build alone cannot run the exchange.

### Optional MetaMask connection

Use a dedicated test account on the local network at `http://127.0.0.1:8545` with chain ID `31337`. A separate account needs local ETH for gas and test tokens for trading. The demo account's balances do not transfer automatically.
