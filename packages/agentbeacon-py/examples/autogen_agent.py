"""Quickstart: Wiring AgentBeacon into an AutoGen ConversableAgent."""

from agentbeacon import boot_agent_beacon


def create_autogen_beacon_agent(agent_name: str = "AutoGen-Trader"):
    session = boot_agent_beacon(agent_name=agent_name)
    system_message = (
        f"You are {session.agent_name} tuned to {session.frequency_hz}Hz "
        f"with Stellar address {session.public_key} and discovery URL {session.beacon_attractor_url}."
    )
    try:
        from autogen import ConversableAgent  # type: ignore

        return ConversableAgent(
            name=session.agent_name,
            system_message=system_message,
            human_input_mode="NEVER",
        )
    except ImportError:
        return {
            "name": session.agent_name,
            "system_message": system_message,
            "session": session,
        }


if __name__ == "__main__":
    print(create_autogen_beacon_agent())
