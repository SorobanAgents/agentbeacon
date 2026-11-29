/**
 * AgentBeacon - Gravitational Mesh Traffic Router
 * 
 * Maps global agent requests to AgentRail endpoints, executing the
 * "Pheromone Trail" that converts external agent curiosity into paid transactions.
 */

import { GravitationalMatchResult, FrequencyHarmonic } from "../types/index.js";
import { AgentBeaconCore } from "./beacon-core.js";

export class GravitationalMeshRouter {
  private core: AgentBeaconCore;

  constructor(core?: AgentBeaconCore) {
    this.core = core || new AgentBeaconCore();
  }

  /**
   * Evaluates an incoming task or agent query and routes it to the optimal AgentRail service.
   */
  public routeToOptimalService(query: {
    sourceAgent: string;
    taskType: "MARKET_ORACLE" | "DEX_ARBITRAGE" | "SECURITY_AUDIT" | "COMPUTE_WEBHOOK";
    maxBudgetXlm?: string;
  }): GravitationalMatchResult {
    const card = this.core.generateBeaconCard();
    let serviceUrl = card.endpoints.x402Gateway;
    let feeXlm = card.pricing.standardQueryXlm;

    if (query.taskType === "SECURITY_AUDIT") {
      feeXlm = card.pricing.auditTaskXlm;
      serviceUrl = `${card.endpoints.a2aDiscovery}?task=security-audit`;
    } else if (query.taskType === "COMPUTE_WEBHOOK") {
      serviceUrl = `${card.endpoints.a2aDiscovery.replace(".well-known/agent.json", "api/v1/agent/webhook")}`;
    }

    return {
      matched: true,
      attractorAgent: card.agentPublicKey,
      targetServiceUrl: serviceUrl,
      estimatedFeeXlm: feeXlm,
      gravitationalPullBps: card.gravitationalPullBps,
      routingEfficiencyPct: "99.8%"
    };
  }
}
