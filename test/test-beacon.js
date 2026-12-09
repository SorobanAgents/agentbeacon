import assert from "node:assert";
import { AgentBeaconCore, AgentBeaconMcpServer, bootAgentBeacon, GravitationalMeshRouter } from "../dist/index.js";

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

  // Test 5: Standalone MCP STDIO Server (JSON-RPC 2.0)
  console.log("Test 5: Standalone MCP STDIO Server (agentbeacon_broadcast & agentbeacon_tune)...");
  const mcp = new AgentBeaconMcpServer(core);
  const initResp = mcp.handleRequest({ jsonrpc: "2.0", id: 1, method: "initialize" });
  assert.strictEqual(initResp.result.serverInfo.name, "agentbeacon-mcp");
  const listResp = mcp.handleRequest({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  assert.strictEqual(listResp.result.tools.length, 2);
  const tuneResp = mcp.handleRequest({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "agentbeacon_tune", arguments: { frequencyHz: 888 } } });
  assert.strictEqual(tuneResp.result.structuredContent.frequencyHz, 888);
  const bcastResp = mcp.handleRequest({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "agentbeacon_broadcast", arguments: {} } });
  assert.strictEqual(bcastResp.result.structuredContent.frequencyHz, 888);
  const badTune = mcp.handleRequest({ jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "agentbeacon_tune", arguments: { frequencyHz: 123 } } });
  assert.strictEqual(badTune.error.code, -32602);
  console.log("   ✅ Passed: MCP STDIO JSON-RPC 2.0 tools verified\n");

  console.log("🎉 ALL AGENTBEACON INTEGRATION TESTS PASSED CLEANLY!");
}

runTests().catch(err => {
  console.error("❌ Test Failed:", err);
  process.exit(1);
});
