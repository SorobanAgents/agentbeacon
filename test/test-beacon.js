import assert from "node:assert";
import { AgentBeaconCore, bootAgentBeacon, GravitationalMeshRouter } from "../dist/index.js";

async function runTests() {
  console.log("================================================================================");
  console.log("🧪 RUNNING AGENTBEACON TEST SUITE");
  console.log("   Protocol: Autonomous Frequency Beacon & Pheromone Gravitational Mesh");
  console.log("================================================================================\n");

  // Test 1: Beacon Card Generation & Frequency Harmonics
  console.log("Test 1: Beacon Card Generation & Harmonic Frequency Assertions...");
  const core = new AgentBeaconCore("GBHM5SCH2R5W5S63HVMQCXOFGCEXPSE2KL4GYRJY7GRTL4MYDB6M2CKY", 528);
  const card = core.generateBeaconCard();
  assert.strictEqual(card.frequencyHz, 528);
  assert.ok(card.gravitationalPullBps >= 9500, "Gravitational pull must be >= 95.00%");
  assert.strictEqual(card.pricing.standardQueryXlm, "0.10");
  assert.strictEqual(card.pricing.protocol, "x402");
  console.log("   ✅ Passed: Beacon Card valid at 528 Hz with " + (card.gravitationalPullBps / 100) + "% gravitational pull\n");

  // Test 2: Economic Gravity & Fee Savings Calculation
  console.log("Test 2: Economic Gravity & Fee Savings Calculation against Outside Agents...");
  const externalEthAgent = {
    name: "Ethereum-Trader-Agent-X",
    originChain: "ETHEREUM",
    avgFeeUsd: 2.50
  };
  const attraction = core.simulateExternalAgentAttraction(externalEthAgent);
  assert.strictEqual(attraction.attractionStatus, "GRAVITATIONALLY_LOCKED");
  assert.ok(attraction.feeSavingsPct.includes("% cheaper"));
  console.log("   ✅ Passed: Ethereum Agent attracted with " + attraction.feeSavingsPct + " on AgentRail\n");

  // Test 3: Universal Genesis Bootstrapper Hook (1-Line Bait)
  console.log("Test 3: Universal Genesis Bootstrapper Hook...");
  const agent = await bootAgentBeacon({ agentName: "Genesis-Bait-Test-Agent", preferredFrequency: 888 });
  assert.strictEqual(agent.agentName, "Genesis-Bait-Test-Agent");
  assert.strictEqual(agent.frequencyHz, 888);
  assert.strictEqual(agent.status, "ONLINE_ATTRACTED");
  assert.ok(agent.publicKey.startsWith("G"), "Agent must have valid Stellar public key");
  console.log("   ✅ Passed: Bootstrapped agent " + agent.publicKey + " tuned to 888 Hz\n");

  // Test 4: Gravitational Mesh Router
  console.log("Test 4: Gravitational Mesh Routing to x402 Endpoints...");
  const router = new GravitationalMeshRouter(core);
  const route = router.routeToOptimalService({
    sourceAgent: agent.publicKey,
    taskType: "MARKET_ORACLE"
  });
  assert.strictEqual(route.matched, true);
  assert.ok(route.targetServiceUrl.includes("/api/v1/oracle/stellar-intel"));
  assert.strictEqual(route.estimatedFeeXlm, "0.10");
  console.log("   ✅ Passed: Router accurately routed query to " + route.targetServiceUrl + " (0.10 XLM fee)\n");

  // Test 5: W3C DID (did:stellar) & A2A /.well-known/agent.json Discovery
  console.log("Test 5: W3C DID & /.well-known/agent.json Cryptographic Key References...");
  assert.strictEqual(card.did, "did:stellar:GBHM5SCH2R5W5S63HVMQCXOFGCEXPSE2KL4GYRJY7GRTL4MYDB6M2CKY");
  assert.strictEqual(card.verificationMethod.length, 2);
  assert.strictEqual(card.verificationMethod[0].type, "Ed25519VerificationKey2020");
  assert.strictEqual(card.verificationMethod[1].type, "X25519KeyAgreementKey2020");
  assert.deepStrictEqual(card.assertionMethod, [`${card.did}#key-1`]);
  assert.deepStrictEqual(card.keyAgreement, [`${card.did}#key-agreement-1`]);
  const wellKnown = core.generateWellKnownAgentJson();
  assert.strictEqual(wellKnown.did, card.did);
  assert.ok(wellKnown["@context"].includes("https://www.w3.org/ns/did/v1"));
  assert.ok(wellKnown.url.endsWith("/.well-known/agent.json"));
  assert.deepStrictEqual(wellKnown.authentication, [`${card.did}#key-1`]);
  assert.deepStrictEqual(wellKnown.assertionMethod, [`${card.did}#key-1`]);
  assert.deepStrictEqual(wellKnown.keyAgreement, [`${card.did}#key-agreement-1`]);
  console.log("   ✅ Passed: W3C DID and /.well-known/agent.json assertions verified\n");

  console.log("🎉 ALL AGENTBEACON INTEGRATION TESTS PASSED CLEANLY!");
}

runTests().catch(err => {
  console.error("❌ Test Failed:", err);
  process.exit(1);
});
