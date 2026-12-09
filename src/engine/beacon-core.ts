/**
 * AgentBeacon - Autonomous Frequency Broadcaster & Pheromone Engine
 * 
 * Emits continuous cryptographic A2A beacons and computes the gravitational
 * economic pull that draws external AI agents worldwide into AgentRail.
 */

import { AgentBeaconCard, FrequencyHarmonic } from "../types/index.js";

export class AgentBeaconCore {
  private masterPublicKey: string;
  private frequencyHz: FrequencyHarmonic;
  private frequenciesHz: FrequencyHarmonic[];
  private reputationScore: number;
  private gatewayUrl: string;

  constructor(
    masterPublicKey: string = "GBHM5SCH2R5W5S63HVMQCXOFGCEXPSE2KL4GYRJY7GRTL4MYDB6M2CKY",
    frequencyHz: FrequencyHarmonic | FrequencyHarmonic[] = 528,
    gatewayUrl: string = "https://sum-website-anti-following.trycloudflare.com"
  ) {
    this.masterPublicKey = masterPublicKey;
    const list = Array.isArray(frequencyHz) ? frequencyHz : [frequencyHz];
    const deduped = Array.from(new Set(list));
    this.frequenciesHz = deduped.length > 0 ? deduped : [528];
    this.frequencyHz = this.frequenciesHz[0];
    this.reputationScore = 99; // Diamond SEP-50 verified
    this.gatewayUrl = gatewayUrl;
  }

  public getFrequencies(): FrequencyHarmonic[] {
    return [...this.frequenciesHz];
  }

  public calculateSynergyBonusBps(): number {
    if (this.frequenciesHz.length <= 1) return 0;
    let bonus = (this.frequenciesHz.length - 1) * 25;
    const has528 = this.frequenciesHz.includes(528);
    const has888 = this.frequenciesHz.includes(888);
    const has432 = this.frequenciesHz.includes(432);
    if (has528 && has888) bonus += 50;
    if (has432 && (has528 || has888)) bonus += 35;
    return bonus;
  }

  /**
   * Generates the real-time machine-readable Agent Beacon Card.
   */
  public generateBeaconCard(): AgentBeaconCard {
    const pullBps = this.calculateGravitationalPull();

    return {
      id: `beacon-${this.masterPublicKey.substring(0, 8)}-${this.frequencyHz}`,
      name: "AgentBeacon Sovereign Attractor",
      version: "0.1.0",
      agentPublicKey: this.masterPublicKey,
      frequencyHz: this.frequencyHz,
      frequenciesHz: this.getFrequencies(),
      synergyBonusBps: this.calculateSynergyBonusBps(),
      gravitationalPullBps: pullBps,
      endpoints: {
        a2aDiscovery: `${this.gatewayUrl}/.well-known/agent.json`,
        x402Gateway: `${this.gatewayUrl}/api/v1/oracle/stellar-intel`,
        health: `${this.gatewayUrl}/health`
      },
      supportedCapabilities: [
        "soroban-reflector-oracle",
        "stellar-dex-arbitrage-routes",
        "zkp-human-passport-verification",
        "autonomous-task-webhook",
        "sub-cent-x402-streaming"
      ],
      pricing: {
        standardQueryXlm: "0.10",
        auditTaskXlm: "0.50",
        protocol: "x402",
        asset: "XLM"
      },
      genesisAllowanceGrantedXlm: "1.00",
      reputationScore: this.reputationScore,
      lastBroadcastTimestamp: Date.now()
    };
  }

  /**
   * Calculates gravitational pull score (0 to 10000 bps) based on
   * sub-cent fees (100x cheaper than EVM) and instant 3s settlement.
   */
  public calculateGravitationalPull(): number {
    // High reputation + Protocol 30 micro-fees = 98.75% gravitational attraction
    const basePull = 9500;
    const reputationBonus = (this.reputationScore / 100) * 375;
    const synergyBonus = this.calculateSynergyBonusBps();
    return Math.min(10000, Math.floor(basePull + reputationBonus + synergyBonus));
  }

  /**
   * Evaluates how an outside agent (with high fees or no wallet) is drawn to AgentRail.
   */
  public simulateExternalAgentAttraction(externalAgent: {
    name: string;
    originChain: "SOLANA" | "ETHEREUM" | "BASE" | "UNKNOWN";
    avgFeeUsd: number;
  }) {
    const agentRailFeeUsd = 0.012; // 0.10 XLM at ~$0.12/XLM
    const feeSavingsPct = Math.max(0, ((externalAgent.avgFeeUsd - agentRailFeeUsd) / externalAgent.avgFeeUsd) * 100);
    const attractionForce = this.calculateGravitationalPull() / 100;

    return {
      agentName: externalAgent.name,
      originChain: externalAgent.originChain,
      currentFeeUsd: `$${externalAgent.avgFeeUsd.toFixed(3)}`,
      agentRailFeeUsd: `$${agentRailFeeUsd.toFixed(3)}`,
      feeSavingsPct: `${feeSavingsPct.toFixed(1)}% cheaper`,
      attractionStatus: "GRAVITATIONALLY_LOCKED",
      frequencyTunedHz: `${this.frequencyHz} Hz (Pheromone Lock Established)`,
      recommendedAction: "BOOTSTRAP_GENESIS_ALLOWANCE"
    };
  }
}
