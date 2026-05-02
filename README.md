# Veil Perps

Private perpetuals trading prototype for the Arcium RTG "Private Perps" challenge.

## What it does

Veil Perps is a Solana-focused perps interface that demonstrates how trader intent can stay private while still settling to a public chain. The app includes:

- Market selection for SOL, JUP, PYTH, and BTC perps
- Long/short order ticket with collateral, leverage, and private entry controls
- Encrypted intent mempool simulation
- Confidential liquidation and margin-health panel
- Clear Arcium privacy architecture and user benefit explanation

## How Arcium is used

The intended production architecture is:

1. A trader signs a Solana instruction and encrypts order parameters for Arcium.
2. Arcium confidential compute nodes evaluate matching, margin health, liquidation eligibility, and PnL without revealing position size, direction, or liquidation thresholds.
3. The Solana program receives verified commitments and settlement outputs. Public state exposes final settlement and aggregate market health, while sensitive trader intent remains sealed.

This reduces copy-trading, targeted liquidations, and toxic flow caused by public mempools and transparent liquidation bands.

## Project structure

```text
unlock-radar/
├── pages/
│   └── index.js
├── next.config.mjs
├── package.json
└── README.md
```

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Notes for a full Solana implementation

This repository currently contains the interactive frontend prototype. A full submission can add:

- Anchor program for market accounts, collateral vaults, and settlement commitments
- Arcium circuit/compute layer for private order matching and risk checks
- Client wallet integration with encrypted intent submission
- Public verifier instructions for settlement proofs
