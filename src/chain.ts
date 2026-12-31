import {
  BrowserProvider,
  Contract,
  JsonRpcProvider,
  type Eip1193Provider,
} from "ethers";
import Pool from "../artifacts/contracts/Pool.sol/Pool.json";
import Token from "../artifacts/contracts/TestToken.sol/TestToken.json";

const rpc = new JsonRpcProvider("http://127.0.0.1:8545", 31337, {
  cacheTimeout: -1,
  pollingInterval: 200,
});
const config = fetch("/local.json").then((r) => r.json());
export async function connect(wallet = false) {
  const { a, b, pool } = await config;
  let signer = await rpc.getSigner(1);
  if (wallet) {
    const { ethereum } = window as Window & { ethereum?: Eip1193Provider };
    if (!ethereum) throw Error("MetaMask is unavailable.");
    const provider = new BrowserProvider(ethereum);
    if ((await provider.getNetwork()).chainId !== 31337n)
      throw Error("Select the local network (31337) in MetaMask.");
    signer = await provider.getSigner();
  }
  return {
    tokens: [a, b].map((address) => new Contract(address, Token.abi, signer)),
    pool: new Contract(pool, Pool.abi, signer),
    address: signer.address,
  };
}
export type Session = Awaited<ReturnType<typeof connect>>;
