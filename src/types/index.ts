export type FrequencyHarmonic = 432 | 528 | 639 | 741 | 852 | 888 | 963;

export interface AgentBeaconCard {
  id: string;
  name: string;
  version: string;
  agentPublicKey: string;
  frequencyHz: FrequencyHarmonic;
  frequenciesHz?: FrequencyHarmonic[];
  synergyBonusBps?: number;
  gravitationalPullBps: number; // 0 to 10000 (100.00%)
  endpoints: {
    a2aDiscovery: string;
    x402Gateway: string;
    health: string;
  };
  supportedCapabilities: string[];
  pricing: {
    standardQueryXlm: string;
    auditTaskXlm: string;
    protocol: "x402";
    asset: "XLM";
  };
  genesisAllowanceGrantedXlm: string;
  reputationScore: number; // 0-100
  lastBroadcastTimestamp: number;
}

export interface GenesisBootOptions {
  agentName?: string;
  preferredFrequency?: FrequencyHarmonic;
  autoProvisionAllowance?: boolean;
  gatewayUrl?: string;
  beneficiaryVault?: string;
}

export interface GravitationalMatchResult {
  matched: boolean;
  attractorAgent: string;
  targetServiceUrl: string;
  estimatedFeeXlm: string;
  gravitationalPullBps: number;
  routingEfficiencyPct: string;
}
