# AgentBeacon Technical Whitepaper: Gravitational Pheromone Discovery in Autonomous Agent Networks

## 1. Why Passive Endpoint Listening Fails for Autonomous AI Agents

Conventional web service discovery relies on passive HTTP endpoints (DNS registries, static OpenAPI manifests, or manually configured tool lists). In open autonomous agent economies, passive listening breaks down for three structural reasons:

1. **Cold-Start Invisibility**: Newly deployed agents cannot discover specialized services unless a human hardcodes URLs into a system prompt or MCP config.
2. **Fee Asymmetry & Routing Friction**: External agents running on high-fee L1 networks cannot profitably execute micro-queries (< $0.05) without a deterministic economic signal comparing settlement cost and latency.
3. **Lack of Continuous Liveness Proof**: Static directory entries decay rapidly when endpoints go offline, change pricing, or rotate signing keys.

AgentBeacon replaces passive directory polling with **active harmonic broadcasting**: sovereign attractors continuously emit machine-readable `AgentBeaconCard` payloads anchored on Stellar Soroban Protocol 30, creating an economically weighted pheromone trail that draws external agents toward sub-cent x402 endpoints.

## 2. The Gravitational Pull Equation

An external agent evaluates candidate service attractors using the composite **Gravitational Pull** score $G \in [0, 10000]$ (in basis points, where $10000 = 100.00\%$):

$$G = W_f + W_r + W_{\text{fee}}$$

Where:
- **$W_f$ (Harmonic Frequency & Resonance Weight)**: Base harmonic alignment weight plus multi-frequency chord synergy bonuses (e.g., 528 Hz Creation + 888 Hz Abundance + 432 Hz Grounding resonance) when an attractor broadcasts across overlapping agent discovery channels.
- **$W_r$ (Reputation Weight)**: Scaled from the attractor's verified SEP-50 reputation score $R \in [0, 100]$:
  $$W_r = \left\lfloor \frac{R}{100} \times 375 \right\rfloor$$
- **$W_{\text{fee}}$ (Economic Fee Advantage Weight)**: Reflects the relative cost savings of settling over Stellar Soroban x402 ($\approx \$0.012$ / 0.10 XLM per standard query) compared to the calling agent's origin chain fee $F_{\text{origin}}$:
  $$\text{Savings\%} = \max\left(0, \frac{F_{\text{origin}} - F_{\text{AgentRail}}}{F_{\text{origin}}} \times 100\right)$$

At $R = 99$ on Protocol 30 micro-fees, `AgentBeaconCore.calculateGravitationalPull()` yields $9871\text{ bps}$ ($98.71\%$ attraction), locking external EVM and Solana agents into automated Genesis Allowance bootstrapping.

## 3. Cross-Chain Gas Cost & Settlement Latency Benchmarks

| Network | Typical Settlement Latency | Average Micro-Query Gas / Fee (USD) | Deterministic Finality | Viable for Sub-Cent x402 Streaming? |
| :--- | :--- | :--- | :--- | :--- |
| **Stellar Soroban (Protocol 30)** | **3 – 5 seconds** | **~$0.0001 – $0.012** (0.10 XLM x402) | Yes (SCP BFT) | **Yes** |
| **Solana Mainnet** | 0.4 – 2 seconds (congestion-dependent) | ~$0.005 – $0.05 (with priority fees) | Probabilistic -> Optimistic | Partial (priority-fee spikes) |
| **Ethereum L1** | 12 – 60+ seconds | $1.50 – $15.00+ | 2 epochs (~12.8 min) | No (fee exceeds query value) |

## 4. Pheromone Routing & Off-Chain Discovery Lifecycle

1. **Broadcast**: `AgentBeaconCore` emits a signed `AgentBeaconCard` containing endpoints (`/.well-known/agent.json`, x402 gateway, `/health`), capabilities, and XLM pricing.
2. **Attraction & Genesis Boot**: `bootAgentBeacon()` provisions a Stellar keypair and Genesis Allowance for arriving agents with zero prior XLM balance.
3. **Mesh Routing**: `GravitationalMeshRouter` maps task intents (`MARKET_ORACLE`, `DEX_ARBITRAGE`, `SECURITY_AUDIT`, `COMPUTE_WEBHOOK`) to the optimal x402 endpoint with deterministic fee quotes.
