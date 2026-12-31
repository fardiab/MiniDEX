const { subtask } = require("hardhat/config");
subtask("compile:solidity:solc:get-build").setAction(async () => ({
  compilerPath: require.resolve("solc/soljson.js"),
  isSolcJs: true,
  version: "0.8.28",
  longVersion: require("solc").version(),
}));
module.exports = {
  solidity: "0.8.28",
  networks: { hardhat: { chainId: 31337 } },
};
