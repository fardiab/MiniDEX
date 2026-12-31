const { ContractFactory, parseEther: E } = require("ethers");
module.exports = async function seed(provider) {
  const owner = await provider.getSigner(0),
    trader = await provider.getSigner(1);
  async function deploy(name, ...args) {
    const { abi, bytecode } = require(
      "../artifacts/contracts/" + name + ".sol/" + name + ".json",
    );
    return new ContractFactory(abi, bytecode, owner)
      .deploy(...args)
      .then((c) => c.waitForDeployment());
  }
  const a = await deploy("TestToken", "tETH"),
    b = await deploy("TestToken", "tUSDT");
  const pool = await deploy("Pool", a.target, b.target);
  for (const [token, initial, gift] of [
    [a, "10", "5"],
    [b, "30000", "15000"],
  ]) {
    await (await token.approve(pool.target, E(initial))).wait();
    await (await token.transfer(trader.address, E(gift))).wait();
  }
  await (await pool.add(E("10"), E("30000"), 1)).wait();
  return { a, b, pool, trader };
};
