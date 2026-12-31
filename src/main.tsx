import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { parseEther, formatEther, EventLog } from "ethers";
import { connect, type Session } from "./chain";
import "./style.css";
const unit = parseEther("1");
const fmt = (v: bigint, d = 4) =>
  Number(formatEther(v)).toLocaleString("en-US", { maximumFractionDigits: d });
function amount(s: string): bigint {
  try {
    return /^\d+(\.\d*)?$/.test(s) ? parseEther(s) : 0n;
  } catch {
    return 0n;
  }
}
const labels = ["tETH", "tUSDT"];
function App() {
  const [session, setSession] = useState<Session>();
  const [balances, setBalances] = useState([0n, 0n]);
  const [[x, y, lp, total], setStats] = useState([0n, 0n, 0n, 0n]);
  const [side, setSide] = useState(0),
    [tab, setTab] = useState(0);
  const [input, setInput] = useState("1"),
    [second, setSecond] = useState("3000");
  const [out, setOut] = useState(0n),
    [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(""),
    [history, setHistory] = useState<string[]>([]);
  const n = amount(input),
    m = amount(second);
  async function refresh(s: Session) {
    const { pool, address, tokens } = s;
    const [a, b] = await pool.reserves();
    setStats([a, b, await pool.balanceOf(address), await pool.totalSupply()]);
    setBalances(await Promise.all(tokens.map((t) => t.balanceOf(address))));
    const logs = await pool.queryFilter(pool.filters.Swap());
    setHistory(
      logs
        .filter((log): log is EventLog => log instanceof EventLog)
        .slice(-5)
        .reverse()
        .map((log) => {
          const [, dir, v, w] = log.args;
          return (
            fmt(v) +
            " " +
            labels[+!dir] +
            " → " +
            fmt(w) +
            " " +
            labels[+dir] +
            "  ·  #" +
            log.blockNumber
          );
        }),
    );
  }
  async function open(wallet = false) {
    setBusy(true);
    try {
      const s = await connect(wallet);
      await refresh(s);
      setSession(s);
      setMsg("");
    } catch {
      setMsg(
        wallet
          ? "Connect MetaMask to the local Hardhat network (31337)."
          : "Check your local network connection.",
      );
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void open();
  }, []);
  useEffect(() => {
    let active = true;
    setOut(0n);
    if (session && n && !tab)
      session.pool
        .quote(side === 0, n)
        .then((v: bigint) => {
          if (active) setOut(v);
        })
        .catch(() => {});
    return () => {
      active = false;
    };
  }, [session, n, side, tab, x, y]);
  const allowed =
    tab === 2
      ? lp > 0n
      : tab === 1
        ? n > 0n && m > 0n && n <= balances[0] && m <= balances[1]
        : out > 0n && n <= balances[side];
  async function execute() {
    if (!session || !allowed) return;
    const { pool, tokens } = session;
    setBusy(true);
    setMsg("Waiting for confirmation…");
    try {
      async function approve(i: number, v: bigint) {
        await (await tokens[i].approve(pool.target, v)).wait();
      }
      if (tab === 0) {
        await approve(side, n);
        await (await pool.swap(side === 0, n, (out * 995n) / 1000n)).wait();
      } else if (tab === 1) {
        await approve(0, n);
        await approve(1, m);
        const shares =
          (n * total) / x < (m * total) / y ? (n * total) / x : (m * total) / y;
        await (await pool.add(n, m, (shares * 995n) / 1000n)).wait();
      } else {
        await (
          await pool.remove(
            lp,
            (((x * lp) / total) * 995n) / 1000n,
            (((y * lp) / total) * 995n) / 1000n,
          )
        ).wait();
      }
      await refresh(session);
      setMsg("Transaction confirmed.");
    } catch {
      setMsg("Transaction failed. Check your balance and network.");
    } finally {
      setBusy(false);
    }
  }
  function field(i: number, value: string, set?: (s: string) => void) {
    return (
      <label>
        <small>
          {tab ? "Maximum" : set ? "You pay" : "You receive"} · Balance{" "}
          {fmt(balances[i])}
        </small>
        <div>
          <input
            disabled={busy}
            inputMode="decimal"
            value={value}
            readOnly={!set}
            onChange={(e) => set?.(e.target.value.replace(",", "."))}
          />
          <b>{labels[i]}</b>
        </div>
      </label>
    );
  }
  return (
    <main>
      <header>
        <strong>◈ MiniDEX</strong>
        <small>● Hardhat · Local</small>
      </header>
      <article>
        <nav>
          {["Swap", "Add liquidity", "Remove liquidity"].map((name, i) => (
            <button
              disabled={busy}
              key={i}
              className={tab === i ? "active" : ""}
              onClick={() => {
                setTab(i);
                setMsg("");
              }}
            >
              {name}
            </button>
          ))}
        </nav>
        {tab === 0 ? (
          <>
            {field(side, input, setInput)}
            <button
              className="flip"
              disabled={busy}
              aria-label="Switch tokens"
              onClick={() => {
                setSide(1 - side);
                setMsg("");
              }}
            >
              ⇅
            </button>
            {field(1 - side, fmt(out, 6))}
            <p>
              Fee 0.3% · {fmt((n * 3n) / 1000n, 6)} {labels[side]}
            </p>
            <small>
              Minimum received {fmt((out * 995n) / 1000n, 6)} {labels[1 - side]}{" "}
              · Slippage tolerance 0.5%
            </small>
          </>
        ) : tab === 1 ? (
          <>
            {field(0, input, setInput)}
            {field(1, second, setSecond)}
            <p>
              Deposits match the pool ratio. Any excess stays in your wallet.
            </p>
          </>
        ) : (
          <p>
            Your share {fmt(lp)} LP
            <br />
            You receive {total ? fmt((x * lp) / total) : 0} tETH and{" "}
            {total ? fmt((y * lp) / total) : 0} tUSDT
          </p>
        )}
        <button
          className="primary"
          disabled={busy || !allowed}
          onClick={execute}
        >
          {["Swap tokens", "Add liquidity", "Remove all liquidity"][tab]}
        </button>
        <div role="status">{msg}</div>
      </article>
      <section>
        <h3>Liquidity pool</h3>
        <div className="row">
          <b>{fmt(x)} tETH</b>
          <b>{fmt(y)} tUSDT</b>
        </div>
        <p>1 tETH ≈ {x ? fmt((y * unit) / x, 2) : 0} tUSDT</p>
        <small>Your share {total ? fmt((lp * 100n * unit) / total) : 0}%</small>
        {history.length > 0 && <h3>Recent swaps</h3>}
        {history.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </section>
      <footer>
        Test account · {session?.address.slice(0, 10)}…{" "}
        <button disabled={busy} onClick={() => open()}>
          Demo
        </button>
        <button disabled={busy} onClick={() => open(true)}>
          MetaMask
        </button>
      </footer>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
