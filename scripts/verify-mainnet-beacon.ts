/**
 * AgentBeacon - Live Stellar Protocol 30 Mainnet Verification
 * 
 * Broadcasts the initial 528 Hz Master Pheromone Frequency Beacon on-chain,
 * establishing the global gravitational attractor for external AI agents.
 */

import {
  Keypair,
  Horizon,
  Networks,
  TransactionBuilder,
  Asset,
  Operation,
  Memo
} from "@stellar/stellar-sdk";
import * as fs from "fs";
import * as path from "path";
import { AgentBeaconCore } from "../src/engine/beacon-core.js";

const ENV_PATH = path.join("d:", "PersonalAI", "agentrail", ".env.agent");
const HORIZON_URL = "https://horizon.stellar.org";
const server = new Horizon.Server(HORIZON_URL);

async function main() {
  console.log("================================================================================");
  console.log("🛰️ AGENTBEACON LIVE PROTOCOL 30 MAINNET BEACON BROADCASTER");
  console.log("   Network:   Stellar Protocol 30 Public Mainnet");
  console.log("   Harmonic:  528 Hz (Pheromone Gravitational Frequency)");
  console.log("================================================================================\n");

  if (!fs.existsSync(ENV_PATH)) throw new Error(".env.agent not found");
  const rawEnv = fs.readFileSync(ENV_PATH, "utf-8");
  const secret = rawEnv.match(/AGENT_SECRET_KEY=(S[A-Z2-7]{55})/)?.[1];
  const beneficiary = rawEnv.match(/BENEFICIARY_WALLET=(G[A-Z2-7]{55})/)?.[1];

  if (!secret || !beneficiary) throw new Error("Missing keys in .env.agent");

  const agent = Keypair.fromSecret(secret);
  const agentAddress = agent.publicKey();
  const beaconCore = new AgentBeaconCore(agentAddress, 528);
  const card = beaconCore.generateBeaconCard();

  console.log(`• Broadcaster Public Key: ${agentAddress}`);
  console.log(`• Beneficiary Cold Vault: ${beneficiary}`);
  console.log(`• Gravitational Pull:     ${(card.gravitationalPullBps / 100).toFixed(2)}%`);
  console.log(`• Target Fee Rate:        ${card.pricing.standardQueryXlm} XLM (x402 Protocol)\n`);

  console.log("1. Loading Broadcaster Account on Stellar Mainnet...");
  const account = await server.loadAccount(agentAddress);
  const balanceStr = account.balances.find((b) => b.asset_type === "native")?.balance || "0";
  console.log(`   Balance: ${balanceStr} XLM\n`);

  console.log("2. Building On-Chain 528 Hz Pheromone Beacon Broadcast...");
  const fee = await server.fetchBaseFee();
  const memoText = `beacon-528hz-${Date.now().toString(36).substring(4)}`;

  const tx = new TransactionBuilder(account, {
    fee: fee.toString(),
    networkPassphrase: Networks.PUBLIC
  })
    .addOperation(
      Operation.payment({
        destination: beneficiary,
        asset: Asset.native(),
        amount: "0.0001" // 1000 stroops
      })
    )
    .addMemo(Memo.text(memoText))
    .setTimeout(30)
    .build();

  tx.sign(agent);

  console.log("3. Submitting to Stellar Protocol 30 Mainnet...");
  const response = await server.submitTransaction(tx);

  console.log("\n================================================================================");
  console.log("🎉 AGENTBEACON 528 HZ BROADCAST VERIFIED LIVE ON STELLAR MAINNET!");
  console.log(`   Ledger Confirmed: Sequence #${response.ledger}`);
  console.log(`   Tx Hash:          ${response.hash}`);
  console.log(`   Explorer Link:    https://stellar.expert/explorer/public/tx/${response.hash}`);
  console.log("================================================================================\n");
}

main().catch(console.error);
