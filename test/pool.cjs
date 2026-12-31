const { network } = require("hardhat");
const { BrowserProvider, parseEther: E } = require("ethers");
const assert = require("node:assert/strict");
const seed = require("../scripts/seed.cjs");
describe("MiniDEX", function () {
  let a, b, pool, trader;
  beforeEach(async () => {
    ({ a, b, pool, trader } = await seed(
      new BrowserProvider(network.provider),
    ));
    pool = pool.connect(trader);
    for (const t of [a, b])
      await t.connect(trader).approve(pool.target, E("15000"));
  });
  it("İlkin qiymət və LP payı", async () => {
    const [x, y] = await pool.reserves();
    assert.equal(y / x, 3000n);
    assert.equal(await pool.balanceOf(trader.address), 0n);
  });
  for (const dir of [true, false])
    it(dir ? "ETH satışı" : "ETH alışı", async () => {
      const [x, y] = await pool.reserves();
      const amount = dir ? E("1") : E("3000");
      const out = ((dir ? y : x) * 997n) / 10997n;
      assert.equal(await pool.quote(dir, amount), out);
      await pool.swap(dir, amount, out);
      const [u, v] = await pool.reserves();
      assert.equal(u, dir ? x + amount : x - out);
      assert.equal(v, dir ? y - out : y + amount);
      assert(u * v > x * y);
    });
  it("Minimum çıxış və balans limiti", async () => {
    await assert.rejects(pool.swap(true, E("1"), E("3000")), /minimum/);
    await assert.rejects(pool.swap(true, E("6"), 1));
    await assert.rejects(pool.remove(10000, 0, 0));
  });
  it("Artıq USDT hesabda qalır, LP payı geri alınır", async () => {
    await pool.add(E("1"), E("4000"), 1);
    const shares = await pool.balanceOf(trader.address);
    assert(shares > 0n);
    assert((await b.balanceOf(trader.address)) >= E("12000"));
    await pool.remove(shares, 0, 0);
    assert.equal(await pool.balanceOf(trader.address), 0n);
    assert(E("15000") - (await b.balanceOf(trader.address)) <= 1n);
  });
});
