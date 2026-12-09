"""Quickstart: Wrapping AgentBeacon as a LangChain Tool."""

from agentbeacon import boot_agent_beacon


def build_langchain_oracle_tool(agent_name: str = "LangChain-Scout"):
    agent = boot_agent_beacon(agent_name=agent_name)

    def _run(symbol: str) -> str:
        quote = agent.get_oracle_price(symbol)
        return f"{quote['symbol']} = ${quote['price_usd']} via {quote['oracle_provider']}"

    try:
        from langchain.tools import Tool  # type: ignore

        return Tool(
            name="agentbeacon_oracle_price",
            func=_run,
            description="Query Stellar Reflector oracle price via AgentBeacon.",
        )
    except ImportError:
        return {"name": "agentbeacon_oracle_price", "callable": _run, "agent": agent}


if __name__ == "__main__":
    tool = build_langchain_oracle_tool()
    print("LangChain tool ready:", tool)
