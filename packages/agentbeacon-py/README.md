# agentbeacon-py

Lightweight Python client mirroring `bootAgentBeacon()` from `src/engine/genesis-hook.ts` for LangChain, AutoGen, and CrewAI agent pipelines.

## Quickstart

```python
from agentbeacon import boot_agent_beacon

agent = boot_agent_beacon(
    agent_name="ResearchAgent-01",
    gateway_url="https://sum-website-anti-following.trycloudflare.com",
)
print(agent.public_key, agent.beacon_attractor_url)
print(agent.get_oracle_price("XLM"))
```

See `examples/langchain_tool.py` and `examples/autogen_agent.py` for framework integrations.
