import unittest
from agentbeacon import BootstrappedAgent, boot_agent_beacon, generate_ephemeral_keypair


class TestAgentBeaconPythonSdk(unittest.TestCase):
    def test_generate_ephemeral_keypair_strkey_format(self) -> None:
        pub, sec = generate_ephemeral_keypair()
        self.assertTrue(pub.startswith("G"))
        self.assertEqual(len(pub), 56)
        self.assertTrue(sec.startswith("S"))
        self.assertEqual(len(sec), 56)

    def test_boot_agent_beacon_defaults_and_custom(self) -> None:
        agent = boot_agent_beacon(
            agent_name="PyScout",
            gateway_url="https://beacon.example.com/",
            preferred_frequency=432,
        )
        self.assertIsInstance(agent, BootstrappedAgent)
        self.assertEqual(agent.agent_name, "PyScout")
        self.assertEqual(agent.frequency_hz, 432)
        self.assertEqual(agent.status, "ONLINE_ATTRACTED")
        self.assertEqual(agent.beacon_attractor_url, "https://beacon.example.com/.well-known/agent.json")
        self.assertTrue(agent.public_key.startswith("G"))

    def test_invalid_gateway_url_raises(self) -> None:
        with self.assertRaises(ValueError):
            boot_agent_beacon(agent_name="Bad", gateway_url="ftp://invalid")

    def test_pay_for_data_and_oracle_price(self) -> None:
        agent = boot_agent_beacon(agent_name="OracleBot")
        receipt = agent.pay_for_data("https://api.example.com/intel", amount_xlm="0.25")
        self.assertEqual(receipt["status"], "SETTLED_200_OK")
        self.assertEqual(receipt["amount_xlm"], "0.25")
        self.assertTrue(receipt["tx_hash"].startswith("0x_beacon_"))

        xlm = agent.get_oracle_price("xlm")
        self.assertEqual(xlm["symbol"], "XLM")
        self.assertAlmostEqual(xlm["price_usd"], 0.1227)


if __name__ == "__main__":
    unittest.main()
