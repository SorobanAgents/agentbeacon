#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short, Address, Env, Symbol,
};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct BeaconRecord {
    pub agent: Address,
    pub frequency_hz: u64,
    pub gravitational_bps: u32, // 10000 = 100%
    pub endpoint_tag: Symbol,
    pub fee_stroops: i128,
    pub last_broadcast_ledger: u32,
}

#[contracttype]
pub enum DataKey {
    Beacon(Address),
    TotalBeacons,
}

#[contract]
pub struct AgentBeaconRegistry;

#[contractimpl]
impl AgentBeaconRegistry {
    /// Broadcasts or updates an autonomous agent's discovery beacon on Soroban Protocol 30.
    pub fn broadcast_beacon(
        env: Env,
        agent: Address,
        frequency_hz: u64,
        gravitational_bps: u32,
        endpoint_tag: Symbol,
        fee_stroops: i128,
    ) -> BeaconRecord {
        agent.require_auth();

        let current_ledger = env.ledger().sequence();
        let record = BeaconRecord {
            agent: agent.clone(),
            frequency_hz,
            gravitational_bps,
            endpoint_tag,
            fee_stroops,
            last_broadcast_ledger: current_ledger,
        };

        env.storage().persistent().set(&DataKey::Beacon(agent.clone()), &record);

        // Bump TTL rent for 100,000 ledgers (~7 days on Stellar)
        env.storage().persistent().extend_ttl(
            &DataKey::Beacon(agent.clone()),
            100_000,
            200_000,
        );

        record
    }

    /// Queries an agent's registered beacon and gravitational attraction pull.
    pub fn get_beacon(env: Env, agent: Address) -> Option<BeaconRecord> {
        env.storage().persistent().get(&DataKey::Beacon(agent))
    }
}

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::{testutils::Address as _, Env};

    #[test]
    fn test_beacon_registration_and_retrieval() {
        let env = Env::default();
        env.mock_all_auths();
        let contract_id = env.register_contract(None, AgentBeaconRegistry);
        let client = AgentBeaconRegistryClient::new(&env, &contract_id);

        let agent = Address::generate(&env);
        let record = client.broadcast_beacon(
            &agent,
            &528,
            &9850,
            &symbol_short!("x402gate"),
            &1000000,
        );

        assert_eq!(record.frequency_hz, 528);
        assert_eq!(record.gravitational_bps, 9850);
        assert_eq!(record.fee_stroops, 1000000);

        let fetched = client.get_beacon(&agent).unwrap();
        assert_eq!(fetched.frequency_hz, 528);
    }
}
