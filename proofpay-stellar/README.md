# ProofPay — invoice payment proof on Stellar

Freelancers lose money in "I paid / no you didn't" disputes. ProofPay binds an
invoice to a Stellar payment: the SHA-256 hash of the invoice JSON goes into
the transaction memo, so anyone holding the invoice and the transaction hash
can verify on-chain that this exact invoice was paid, to whom, and how much.
No account, no platform lock-in — the proof lives on Stellar.

Built for **Stellar Hacks: Full Orbit** (Dec 2026). Honest status: working
testnet demo built during the hackathon. Mainnet needs wallet integration
(Freighter/Varial) and is not claimed here.

## Verified testnet evidence (2026-12-29)

- TX hash: `81b84250be484002e2ede2a64c7617ac7e7549b57a5866f276b04092222b6392`
- Ledger 6499344, memo type `hash`, payment 1 XLM client → freelancer
- Explorer: https://stellar.expert/explorer/testnet/tx/81b84250be484002e2ede2a64c7617ac7e7549b57a5866f276b04092222b6392

## How to run

```bash
npm install
node demo.mjs
```

One command: creates two throwaway testnet accounts, funds via Friendbot, pays
a demo invoice with its SHA-256 hash in the memo, reads the transaction back
from Horizon and prints verification. No secrets, no env vars, testnet only.

`index.html` is a static verifier: paste a testnet TX hash, it fetches the
transaction + payment from Horizon and shows memo, amount, sender, receiver.

## Who it is for

Freelancers/small agencies invoicing across borders who need a receipt neither
side can fake or lose. Next: wallet signing, USDC, shareable proof links.
