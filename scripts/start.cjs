const { network } = require("hardhat");
const {
  JsonRpcServer,
} = require("hardhat/internal/hardhat-network/jsonrpc/server");
const { BrowserProvider } = require("ethers");
const fs = require("node:fs");
async function main() {
  const { createServer } = await import("vite");
  const host = "127.0.0.1";
  const rpc = new JsonRpcServer({
    hostname: host,
    port: 8545,
    provider: network.provider,
  });
  rpc._httpServer.on("error", (err) => {
    console.error(err.message);
    process.exit(1);
  });
  await rpc.listen();
  const { a, b, pool } = await require("./seed.cjs")(
    new BrowserProvider(network.provider),
  );
  fs.mkdirSync("public", { recursive: true });
  fs.writeFileSync(
    "public/local.json",
    JSON.stringify({ a: a.target, b: b.target, pool: pool.target }),
  );
  const ui = await createServer({
    server: { host, port: 5173, strictPort: true },
  });
  await ui.listen();
  ui.printUrls();
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
