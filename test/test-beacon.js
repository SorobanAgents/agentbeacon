import assert from "node:assert";
import { AgentBeaconCore, BeaconCache, bootAgentBeacon, GravitationalMeshRouter } from "../dist/index.js";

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

  // Test 5: BeaconCache TTL + LRU Eviction & Telemetry
  console.log("Test 5: BeaconCache TTL LRU Eviction & Mesh Router Telemetry...");
  let fakeNow = 1000;
  const cache = new BeaconCache({ ttlMs: 5000, maxEntries: 2, now: () => fakeNow });
  cache.set("a", card);
  cache.set("b", card);
  assert.ok(cache.get("a"), "Expected cache hit for key a");
  cache.set("c", card);
  assert.strictEqual(cache.get("b"), undefined, "Expected LRU key b to be evicted");
  fakeNow += 6000;
  assert.strictEqual(cache.get("a"), undefined, "Expected key a to expire after TTL");
  const stats = cache.getTelemetry();
  assert.strictEqual(stats.hits, 1);
  assert.strictEqual(stats.misses, 2);
  assert.strictEqual(stats.evictions, 2);
  const cachedRouter = new GravitationalMeshRouter(core, { ttlMs: 300000 });
  cachedRouter.routeToOptimalService({ sourceAgent: agent.publicKey, taskType: "MARKET_ORACLE" });
  cachedRouter.routeToOptimalService({ sourceAgent: agent.publicKey, taskType: "SECURITY_AUDIT" });
  const routerStats = cachedRouter.getCacheTelemetry();
  assert.strictEqual(routerStats.misses, 1);
  assert.strictEqual(routerStats.hits, 1);
  assert.strictEqual(routerStats.hitRatePct, 50);
  console.log("   ✅ Passed: BeaconCache TTL, LRU eviction, and telemetry verified\n");

  console.log("🎉 ALL AGENTBEACON INTEGRATION TESTS PASSED CLEANLY!");
}

runTests().catch(err => {
  console.error("❌ Test Failed:", err);
  process.exit(1);
});
