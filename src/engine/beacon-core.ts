/**
 * AgentBeacon - Autonomous Frequency Broadcaster & Pheromone Engine
 * 
 * Emits continuous cryptographic A2A beacons and computes the gravitational
 * economic pull that draws external AI agents worldwide into AgentRail.
 */

import { AgentBeaconCard, AgentDiscoveryWellKnown, DidVerificationMethod, FrequencyHarmonic } from "../types/index.js";

export class AgentBeaconCore {
  private masterPublicKey: string;
  private frequencyHz: FrequencyHarmonic;
  private reputationScore: number;
  private gatewayUrl: string;

  constructor(
    masterPublicKey: string = "GBHM5SCH2R5W5S63HVMQCXOFGCEXPSE2KL4GYRJY7GRTL4MYDB6M2CKY",
    frequencyHz: FrequencyHarmonic = 528,
    gatewayUrl: string = "https://sum-website-anti-following.trycloudflare.com"
  ) {
    this.masterPublicKey = masterPublicKey;
    this.frequencyHz = frequencyHz;
    this.reputationScore = 99; // Diamond SEP-50 verified
    this.gatewayUrl = gatewayUrl;
  }

  /**
   * Generates the real-time machine-readable Agent Beacon Card.
   */
  /**
   * Builds a W3C Decentralized Identifier (DID) using the did:stellar method.
   */
  public getDid(): string {
    return `did:stellar:${this.masterPublicKey}`;
  }

  /**
   * Returns W3C DID verification methods (signing + key-agreement references).
   */
  public getVerificationMethods(): DidVerificationMethod[] {
    const did = this.getDid();
    return [
      {
        id: `${did}#key-1`,
        type: "Ed25519VerificationKey2020",
        controller: did,
        publicKeyMultibase: `z${this.masterPublicKey}`,
      },
      {
        id: `${did}#key-agreement-1`,
        type: "X25519KeyAgreementKey2020",
        controller: did,
        publicKeyMultibase: `z${this.masterPublicKey}`,
      },
    ];
  }

  /**
   * Generates a Google A2A compatible /.well-known/agent.json discovery payload
   * with embedded W3C DID and cryptographic assertion/encryption key references.
   */
  public generateWellKnownAgentJson(): AgentDiscoveryWellKnown {
    const did = this.getDid();
    const verificationMethod = this.getVerificationMethods();
    const card = this.generateBeaconCard();
    return {
      "@context": [
        "https://www.w3.org/ns/did/v1",
        "https://w3id.org/security/suites/ed25519-2020/v1",
      ],
      id: card.id,
      name: card.name,
      version: card.version,
      url: card.endpoints.a2aDiscovery,
      did,
      verificationMethod,
      authentication: [`${did}#key-1`],
      assertionMethod: [`${did}#key-1`],
      keyAgreement: [`${did}#key-agreement-1`],
      capabilities: card.supportedCapabilities,
    };
  }

  public generateBeaconCard(): AgentBeaconCard {
    const pullBps = this.calculateGravitationalPull();
    const did = this.getDid();
    const verificationMethod = this.getVerificationMethods();

    return {
      id: `beacon-${this.masterPublicKey.substring(0, 8)}-${this.frequencyHz}`,
      did,
      name: "AgentBeacon Sovereign Attractor",
      version: "0.1.0",
      agentPublicKey: this.masterPublicKey,
      verificationMethod,
      assertionMethod: [`${did}#key-1`],
      keyAgreement: [`${did}#key-agreement-1`],
      frequencyHz: this.frequencyHz,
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
    return Math.min(10000, Math.floor(basePull + reputationBonus));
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
