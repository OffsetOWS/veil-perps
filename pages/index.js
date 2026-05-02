import Head from "next/head";
import { useMemo, useState } from "react";

const MARKETS = [
  { symbol: "SOL-PERP", asset: "Solana", price: 146.82, change: 2.18, funding: 0.012, oi: "42.8M", depth: "8.4M", skew: "Long 54%" },
  { symbol: "JUP-PERP", asset: "Jupiter", price: 0.91, change: -1.44, funding: -0.006, oi: "13.1M", depth: "2.9M", skew: "Short 51%" },
  { symbol: "PYTH-PERP", asset: "Pyth", price: 0.38, change: 4.07, funding: 0.019, oi: "9.6M", depth: "1.8M", skew: "Long 58%" },
  { symbol: "BTC-PERP", asset: "Bitcoin", price: 64280, change: 0.83, funding: 0.004, oi: "88.2M", depth: "18.7M", skew: "Balanced" },
];

const PRIVATE_ORDERS = [
  { id: "0x8e91", market: "SOL-PERP", side: "Long", size: "$24,000", leverage: "5x", status: "Matched privately", age: "18s" },
  { id: "0xa7bc", market: "BTC-PERP", side: "Short", size: "$61,500", leverage: "3x", status: "Risk check sealed", age: "34s" },
  { id: "0x19d4", market: "PYTH-PERP", side: "Long", size: "$8,200", leverage: "7x", status: "Awaiting counterflow", age: "52s" },
];

const LIQUIDATION_CHECKS = [
  { label: "Margin health", value: "62%", tone: "good" },
  { label: "Private liquidation band", value: "Sealed", tone: "neutral" },
  { label: "Oracle freshness", value: "0.8s", tone: "good" },
  { label: "Adversarial copy risk", value: "Low", tone: "good" },
];

function formatUsd(value) {
  if (value >= 1000) return `$${Math.round(value).toLocaleString()}`;
  return `$${value.toFixed(2)}`;
}

function getLiquidation(price, side, leverage) {
  const maintenance = 0.015;
  const move = 1 / leverage - maintenance;
  const raw = side === "Long" ? price * (1 - move) : price * (1 + move);
  return raw;
}

function getPnL(price, side, size, entryOffset) {
  const entry = price * (1 + entryOffset / 100);
  const qty = size / entry;
  const pnl = side === "Long" ? (price - entry) * qty : (entry - price) * qty;
  return { entry, pnl };
}

export default function PrivatePerps() {
  const [market, setMarket] = useState(MARKETS[0]);
  const [side, setSide] = useState("Long");
  const [collateral, setCollateral] = useState(2400);
  const [leverage, setLeverage] = useState(5);
  const [entryOffset, setEntryOffset] = useState(-0.8);
  const [orders, setOrders] = useState(PRIVATE_ORDERS);

  const size = collateral * leverage;
  const liquidation = getLiquidation(market.price, side, leverage);
  const { entry, pnl } = getPnL(market.price, side, size, entryOffset);
  const marginRatio = Math.max(8, Math.min(96, Math.round((collateral / Math.max(Math.abs(pnl) + collateral, 1)) * 100)));
  const privacyScore = useMemo(() => Math.round(86 + Math.min(leverage, 8) + Math.max(0, collateral / 4000)), [collateral, leverage]);

  function submitIntent() {
    const next = {
      id: `0x${Math.random().toString(16).slice(2, 6)}`,
      market: market.symbol,
      side,
      size: formatUsd(size),
      leverage: `${leverage}x`,
      status: "Encrypted intent queued",
      age: "now",
    };
    setOrders([next, ...orders.slice(0, 5)]);
  }

  return (
    <>
      <Head>
        <title>Veil Perps | Private Solana Perpetuals</title>
        <meta name="description" content="A private perpetuals trading prototype powered by Arcium-style confidential compute." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </Head>

      <style>{`
        :root {
          --bg: #080a0f;
          --panel: #10151d;
          --panel-2: #151c26;
          --line: rgba(255,255,255,0.09);
          --muted: #8c98a8;
          --text: #edf2f7;
          --green: #36e09f;
          --red: #ff5f6d;
          --yellow: #f4c15d;
          --blue: #72a8ff;
          --cyan: #5eead4;
        }
        * { box-sizing: border-box; }
        html, body { margin: 0; min-height: 100vh; background: var(--bg); color: var(--text); font-family: Inter, system-ui, sans-serif; }
        body {
          background:
            radial-gradient(circle at 18% 12%, rgba(94,234,212,0.12), transparent 28%),
            radial-gradient(circle at 90% 4%, rgba(114,168,255,0.14), transparent 30%),
            linear-gradient(180deg, #080a0f 0%, #0b1017 42%, #080a0f 100%);
        }
        button, input { font: inherit; }
        button { cursor: pointer; }
        .shell { width: min(1440px, 100%); margin: 0 auto; padding: 18px; }
        .topbar { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin-bottom: 18px; }
        .brand { display: flex; align-items: center; gap: 12px; min-width: 230px; }
        .mark { width: 36px; height: 36px; border-radius: 8px; background: linear-gradient(135deg, var(--cyan), var(--blue)); position: relative; }
        .mark:after { content: ""; position: absolute; inset: 9px; border: 2px solid rgba(8,10,15,0.88); border-radius: 50%; }
        .brand strong { display: block; font-size: 17px; letter-spacing: 0; }
        .brand span, .eyebrow { color: var(--muted); font-size: 12px; }
        .nav { display: flex; gap: 6px; padding: 5px; background: rgba(255,255,255,0.04); border: 1px solid var(--line); border-radius: 8px; }
        .nav button, .wallet, .ghost, .primary, .side-btn {
          border: 1px solid var(--line); border-radius: 7px; color: var(--text); background: rgba(255,255,255,0.04);
        }
        .nav button { padding: 8px 13px; color: var(--muted); }
        .nav button:first-child { background: rgba(94,234,212,0.12); color: var(--cyan); border-color: rgba(94,234,212,0.35); }
        .wallet { padding: 10px 14px; background: rgba(54,224,159,0.1); color: var(--green); border-color: rgba(54,224,159,0.3); }
        .hero { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 18px; margin-bottom: 18px; }
        .market-strip, .panel, .ticket, .rail { border: 1px solid var(--line); background: rgba(16,21,29,0.82); backdrop-filter: blur(18px); border-radius: 8px; }
        .market-strip { display: grid; grid-template-columns: repeat(4, minmax(160px, 1fr)); overflow: hidden; }
        .market-card { padding: 15px; border-right: 1px solid var(--line); text-align: left; background: transparent; color: inherit; border-top: 0; border-bottom: 0; border-left: 0; border-radius: 0; }
        .market-card:last-child { border-right: 0; }
        .market-card.active { background: rgba(94,234,212,0.09); box-shadow: inset 0 -2px 0 var(--cyan); }
        .market-row { display: flex; justify-content: space-between; gap: 12px; align-items: center; }
        .market-card strong { font-size: 14px; }
        .price { font-size: 21px; font-weight: 800; margin-top: 10px; }
        .positive { color: var(--green); }
        .negative { color: var(--red); }
        .muted { color: var(--muted); }
        .grid { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 18px; align-items: start; }
        .chart { padding: 18px; position: relative; overflow: hidden; }
        .chart-head { display: flex; justify-content: space-between; gap: 16px; align-items: flex-start; margin-bottom: 18px; }
        h1 { margin: 0; font-size: clamp(30px, 5vw, 62px); line-height: 0.96; letter-spacing: 0; max-width: 760px; }
        h2 { margin: 0; font-size: 17px; letter-spacing: 0; }
        p { color: var(--muted); line-height: 1.6; margin: 0; }
        .chart-area { position: relative; height: 290px; margin-top: 18px; border: 1px solid rgba(255,255,255,0.06); border-radius: 8px; overflow: hidden; background: linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01)); }
        .gridlines { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px); background-size: 100% 25%, 12.5% 100%; }
        .path { position: absolute; inset: 24px 18px 42px; clip-path: polygon(0 67%, 9% 61%, 18% 64%, 28% 45%, 38% 52%, 49% 30%, 59% 38%, 70% 20%, 81% 31%, 91% 18%, 100% 24%, 100% 100%, 0 100%); background: linear-gradient(180deg, rgba(54,224,159,0.48), rgba(54,224,159,0)); }
        .line { position: absolute; left: 18px; right: 18px; top: 44%; height: 2px; background: linear-gradient(90deg, transparent, var(--green), transparent); box-shadow: 0 0 22px rgba(54,224,159,0.45); transform: rotate(-8deg); }
        .sealed { position: absolute; right: 20px; top: 18px; display: flex; gap: 8px; align-items: center; padding: 8px 10px; border: 1px solid rgba(94,234,212,0.25); border-radius: 7px; background: rgba(94,234,212,0.08); color: var(--cyan); font-size: 12px; font-weight: 700; }
        .dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; box-shadow: 0 0 16px currentColor; }
        .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-top: 22px; max-width: 780px; }
        .stat { padding: 12px; border: 1px solid var(--line); border-radius: 8px; background: rgba(255,255,255,0.035); }
        .stat b { display: block; margin-top: 6px; font-size: 18px; }
        .ticket { padding: 16px; }
        .tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 16px 0; }
        .side-btn { padding: 11px; font-weight: 800; }
        .side-btn.long { background: rgba(54,224,159,0.12); border-color: rgba(54,224,159,0.28); color: var(--green); }
        .side-btn.short { background: rgba(255,95,109,0.12); border-color: rgba(255,95,109,0.28); color: var(--red); }
        .field { margin-bottom: 14px; }
        .field label { display: flex; justify-content: space-between; color: var(--muted); font-size: 12px; margin-bottom: 8px; }
        .field input[type="number"] { width: 100%; padding: 12px; border: 1px solid var(--line); border-radius: 7px; background: rgba(255,255,255,0.045); color: var(--text); }
        .field input[type="range"] { width: 100%; accent-color: var(--cyan); }
        .summary { display: grid; gap: 8px; padding: 12px; border: 1px solid var(--line); border-radius: 8px; background: rgba(0,0,0,0.16); margin: 14px 0; }
        .summary div { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; }
        .primary { width: 100%; padding: 13px 14px; background: linear-gradient(135deg, var(--cyan), var(--blue)); color: #071018; font-weight: 900; border: 0; }
        .ghost { padding: 10px 12px; color: var(--muted); }
        .rail { padding: 16px; }
        .checks { display: grid; gap: 10px; margin-top: 14px; }
        .check { display: flex; justify-content: space-between; gap: 12px; padding: 11px; border: 1px solid var(--line); border-radius: 7px; background: rgba(255,255,255,0.035); }
        .layout-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-top: 18px; }
        .order { display: grid; grid-template-columns: 74px 1fr auto; gap: 12px; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--line); }
        .order:last-child { border-bottom: 0; }
        .pill { display: inline-flex; align-items: center; gap: 6px; padding: 5px 8px; border-radius: 999px; border: 1px solid rgba(94,234,212,0.24); color: var(--cyan); background: rgba(94,234,212,0.07); font-size: 12px; font-weight: 700; }
        .steps { display: grid; gap: 12px; margin-top: 14px; }
        .step { display: grid; grid-template-columns: 34px 1fr; gap: 12px; padding: 12px; border: 1px solid var(--line); border-radius: 8px; background: rgba(255,255,255,0.035); }
        .num { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 7px; background: rgba(114,168,255,0.14); color: var(--blue); font-weight: 900; }
        .footer { margin-top: 18px; padding: 16px; color: var(--muted); border: 1px solid var(--line); border-radius: 8px; background: rgba(255,255,255,0.03); display: flex; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
        @media (max-width: 1050px) {
          .hero, .grid, .layout-2 { grid-template-columns: 1fr; }
          .market-strip { grid-template-columns: repeat(2, 1fr); }
          .stats { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 620px) {
          .shell { padding: 12px; }
          .topbar { align-items: stretch; flex-direction: column; }
          .nav { overflow-x: auto; }
          .market-strip { grid-template-columns: 1fr; }
          .chart-area { height: 250px; }
          .stats { grid-template-columns: 1fr; }
          .order { grid-template-columns: 1fr; }
        }
      `}</style>

      <main className="shell">
        <header className="topbar">
          <div className="brand">
            <div className="mark" />
            <div>
              <strong>Veil Perps</strong>
              <span>Private perpetuals on Solana</span>
            </div>
          </div>
          <nav className="nav" aria-label="Workspace">
            <button>Trade</button>
            <button>Pool</button>
            <button>Risk</button>
            <button>Docs</button>
          </nav>
          <button className="wallet">Connect Wallet</button>
        </header>

        <section className="hero">
          <div className="panel chart">
            <div className="chart-head">
              <div>
                <p className="eyebrow">ARCIUM RTG / DEV PRIVATE PERPS</p>
                <h1>Trade perps without broadcasting your intent.</h1>
                <p style={{ maxWidth: 680, marginTop: 14 }}>
                  Orders, positions, margin health, and liquidation checks are computed inside a confidential Arcium network. Solana only receives commitments, settlements, and final PnL.
                </p>
              </div>
              <span className="pill"><span className="dot" /> MPC active</span>
            </div>
            <div className="stats">
              <div className="stat"><span className="muted">Private volume</span><b>$18.4M</b></div>
              <div className="stat"><span className="muted">Matched intents</span><b>1,284</b></div>
              <div className="stat"><span className="muted">Privacy score</span><b>{privacyScore}%</b></div>
              <div className="stat"><span className="muted">Settlement</span><b>Solana</b></div>
            </div>
            <div className="chart-area" aria-label="Market chart mockup">
              <div className="gridlines" />
              <div className="path" />
              <div className="line" />
              <div className="sealed"><span className="dot" /> sealed orderbook</div>
            </div>
          </div>

          <aside className="ticket">
            <p className="eyebrow">ORDER TICKET</p>
            <h2>{market.symbol}</h2>
            <div className="tabs">
              <button className={`side-btn ${side === "Long" ? "long" : ""}`} onClick={() => setSide("Long")}>Long</button>
              <button className={`side-btn ${side === "Short" ? "short" : ""}`} onClick={() => setSide("Short")}>Short</button>
            </div>
            <div className="field">
              <label><span>Collateral</span><span>USDC</span></label>
              <input type="number" min="100" value={collateral} onChange={(event) => setCollateral(Number(event.target.value || 0))} />
            </div>
            <div className="field">
              <label><span>Leverage</span><span>{leverage}x</span></label>
              <input type="range" min="1" max="12" value={leverage} onChange={(event) => setLeverage(Number(event.target.value))} />
            </div>
            <div className="field">
              <label><span>Private entry offset</span><span>{entryOffset.toFixed(1)}%</span></label>
              <input type="range" min="-3" max="3" step="0.1" value={entryOffset} onChange={(event) => setEntryOffset(Number(event.target.value))} />
            </div>
            <div className="summary">
              <div><span className="muted">Position size</span><strong>{formatUsd(size)}</strong></div>
              <div><span className="muted">Entry</span><strong>{formatUsd(entry)}</strong></div>
              <div><span className="muted">Liq. threshold</span><strong>{formatUsd(liquidation)}</strong></div>
              <div><span className="muted">Private PnL preview</span><strong className={pnl >= 0 ? "positive" : "negative"}>{pnl >= 0 ? "+" : ""}{formatUsd(pnl)}</strong></div>
            </div>
            <button className="primary" onClick={submitIntent}>Encrypt and Submit Intent</button>
          </aside>
        </section>

        <section className="market-strip" aria-label="Markets">
          {MARKETS.map((item) => (
            <button key={item.symbol} className={`market-card ${item.symbol === market.symbol ? "active" : ""}`} onClick={() => setMarket(item)}>
              <div className="market-row">
                <strong>{item.symbol}</strong>
                <span className={item.change >= 0 ? "positive" : "negative"}>{item.change >= 0 ? "+" : ""}{item.change}%</span>
              </div>
              <div className="price">{formatUsd(item.price)}</div>
              <div className="market-row muted" style={{ marginTop: 10, fontSize: 12 }}>
                <span>Funding {item.funding}%</span>
                <span>OI {item.oi}</span>
              </div>
            </button>
          ))}
        </section>

        <section className="grid" style={{ marginTop: 18 }}>
          <div className="panel" style={{ padding: 16 }}>
            <div className="chart-head" style={{ marginBottom: 8 }}>
              <div>
                <p className="eyebrow">PRIVATE INTENT MEMPOOL</p>
                <h2>Only encrypted commitments are visible before settlement.</h2>
              </div>
              <button className="ghost">Export proof</button>
            </div>
            {orders.map((order) => (
              <div className="order" key={`${order.id}-${order.age}`}>
                <strong>{order.id}</strong>
                <div>
                  <div>{order.market} / {order.side} / {order.size} / {order.leverage}</div>
                  <span className="muted">{order.status}</span>
                </div>
                <span className="pill">{order.age}</span>
              </div>
            ))}
          </div>

          <aside className="rail">
            <p className="eyebrow">CONFIDENTIAL RISK ENGINE</p>
            <h2>Liquidation checks run privately.</h2>
            <div style={{ marginTop: 14 }}>
              <div className="muted" style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span>Margin ratio</span><span>{marginRatio}%</span>
              </div>
              <div style={{ height: 10, borderRadius: 999, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                <div style={{ width: `${marginRatio}%`, height: "100%", background: "linear-gradient(90deg, var(--green), var(--yellow))" }} />
              </div>
            </div>
            <div className="checks">
              {LIQUIDATION_CHECKS.map((check) => (
                <div className="check" key={check.label}>
                  <span className="muted">{check.label}</span>
                  <strong className={check.tone === "good" ? "positive" : ""}>{check.value}</strong>
                </div>
              ))}
            </div>
          </aside>
        </section>

        <section className="layout-2">
          <div className="panel" style={{ padding: 16 }}>
            <p className="eyebrow">HOW ARCIUM IS USED</p>
            <h2>Privacy architecture</h2>
            <div className="steps">
              <div className="step"><div className="num">1</div><p>Wallet signs a Solana instruction and encrypts order details for Arcium confidential compute nodes.</p></div>
              <div className="step"><div className="num">2</div><p>Arcium matches compatible intents and computes margin, liquidation eligibility, and unrealized PnL without exposing size, direction, or threshold.</p></div>
              <div className="step"><div className="num">3</div><p>The program settles verified commitments on Solana. Public state contains market health and final PnL, not trader strategy.</p></div>
            </div>
          </div>

          <div className="panel" style={{ padding: 16 }}>
            <p className="eyebrow">WHY IT MATTERS</p>
            <h2>Perps without the predatory surface area</h2>
            <div className="steps">
              <div className="step"><div className="num">A</div><p>Copy-trading becomes harder because pending position direction and leverage are sealed until settlement.</p></div>
              <div className="step"><div className="num">B</div><p>Liquidation hunting is reduced because liquidation bands are checked privately instead of being revealed as public targets.</p></div>
              <div className="step"><div className="num">C</div><p>Market makers can quote deeper liquidity because toxic flow and intent leakage are materially reduced.</p></div>
            </div>
          </div>
        </section>

        <footer className="footer">
          <span>Prototype for Arcium RTG: Private Perps.</span>
          <span>Open-source ready / English submission / Solana settlement model.</span>
        </footer>
      </main>
    </>
  );
}
