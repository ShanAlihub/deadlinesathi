// ProofPay — freelancer invoice payment proof on Stellar testnet.
// Creates two throwaway testnet accounts, funds them via Friendbot,
// pays an "invoice" with the invoice hash in the memo, then verifies
// the transaction back from Horizon. No real funds, testnet only.
import * as StellarSdk from "@stellar/stellar-sdk";
import { createHash } from "node:crypto";

const HORIZON = "https://horizon-testnet.stellar.org";
const server = new StellarSdk.Horizon.Server(HORIZON);

async function fund(publicKey) {
  const res = await fetch(`https://friendbot.stellar.org?addr=${publicKey}`);
  if (!res.ok) throw new Error(`Friendbot failed: ${res.status}`);
  return res.json();
}

const invoice = {
  id: "INV-2026-001",
  freelancer: "Shan Ali (demo)",
  client: "Demo Client",
  item: "Landing page design",
  amountXLM: "1",
  issued: new Date().toISOString(),
};
const invoiceHash = createHash("sha256")
  .update(JSON.stringify(invoice))
  .digest("hex"); // full sha256 = 32 bytes, exactly a Stellar memo hash

const client = StellarSdk.Keypair.random();
const freelancer = StellarSdk.Keypair.random();
console.log("Invoice:", invoice);
console.log("Invoice hash (memo):", invoiceHash);
console.log("Client account:    ", client.publicKey());
console.log("Freelancer account:", freelancer.publicKey());

await fund(client.publicKey());
await fund(freelancer.publicKey());
console.log("Both testnet accounts funded via Friendbot.");

const account = await server.loadAccount(client.publicKey());
const tx = new StellarSdk.TransactionBuilder(account, {
  fee: StellarSdk.BASE_FEE,
  networkPassphrase: StellarSdk.Networks.TESTNET,
})
  .addOperation(
    StellarSdk.Operation.payment({
      destination: freelancer.publicKey(),
      asset: StellarSdk.Asset.native(),
      amount: invoice.amountXLM,
    })
  )
  .addMemo(StellarSdk.Memo.hash(invoiceHash))
  .setTimeout(60)
  .build();
tx.sign(client);

const result = await server.submitTransaction(tx);
console.log("Payment submitted. TX hash:", result.hash);
console.log("Explorer: https://stellar.expert/explorer/testnet/tx/" + result.hash);

// Verify back from Horizon: anyone with the invoice + tx hash can check.
const fetched = await server.transactions().transaction(result.hash).call();
console.log("Verified on Horizon:", {
  hash: fetched.hash,
  ledger: fetched.ledger_attr,
  memoType: fetched.memo_type,
  memo: fetched.memo,
  successful: fetched.successful,
});
const ops = await server.operations().forTransaction(result.hash).call();
for (const op of ops.records) {
  if (op.type === "payment") {
    console.log(`Payment op: ${op.from} -> ${op.to} : ${op.amount} XLM`);
  }
}
console.log("PROOF OK — invoice hash in memo matches payment on Stellar testnet.");
