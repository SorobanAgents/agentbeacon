#![no_std]
use soroban_sdk::{
    contract, contracterror, contractevent, contractimpl, contracttype, token, Address, BytesN,
    Env, Symbol,
};

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum BeaconError {
    AlreadyInitialized = 1,
    NotInitialized = 2,
    InvalidBps = 3,
    InvalidStake = 4,
    ZeroDigest = 5,
    BeaconNotFound = 6,
    InsufficientStake = 7,
    Unauthorized = 8,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct BeaconRecord {
    pub agent: Address,
    pub frequency_hz: u64,
    pub gravitational_bps: u32, // 0..=10000
    pub endpoint_tag: Symbol,
    pub endpoint_digest: BytesN<32>,
    pub fee_stroops: i128,
    pub staked_stroops: i128,
    pub effective_rank: i128,
    pub last_broadcast_ledger: u32,
    pub active: bool,
}

#[contracttype]
pub enum DataKey {
    Admin,
    Token,
    Treasury,
    Beacon(Address),
    TotalStaked,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct BeaconBroadcastEvent {
    pub agent: Address,
    pub frequency_hz: u64,
    pub staked_stroops: i128,
    pub effective_rank: i128,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct BeaconSlashedEvent {
    pub agent: Address,
    pub slashed_stroops: i128,
}

#[contract]
pub struct AgentBeaconRegistry;

#[contractimpl]
impl AgentBeaconRegistry {
    /// Initializes the stake-weighted AgentBeacon discovery registry backed by a SAC token.
    pub fn initialize(
        env: Env,
        admin: Address,
        token: Address,
        treasury: Address,
    ) -> Result<(), BeaconError> {
        if env.storage().instance().has(&DataKey::Admin) {
            return Err(BeaconError::AlreadyInitialized);
        }
        admin.require_auth();
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::Token, &token);
        env.storage().instance().set(&DataKey::Treasury, &treasury);
        env.storage().instance().set(&DataKey::TotalStaked, &0i128);
        Ok(())
    }

    /// Broadcasts or updates a discovery beacon with real SAC stake collateral and SHA-256 endpoint attestation.
    pub fn broadcast_beacon(
        env: Env,
        agent: Address,
        frequency_hz: u64,
        gravitational_bps: u32,
        endpoint_tag: Symbol,
        endpoint_digest: BytesN<32>,
        fee_stroops: i128,
        additional_stake_stroops: i128,
    ) -> Result<BeaconRecord, BeaconError> {
        agent.require_auth();

        let token_addr: Address = env
            .storage()
            .instance()
            .get(&DataKey::Token)
            .ok_or(BeaconError::NotInitialized)?;

        if gravitational_bps > 10_000 || fee_stroops < 0 {
            return Err(BeaconError::InvalidBps);
        }
        if additional_stake_stroops < 0 {
            return Err(BeaconError::InvalidStake);
        }
        if endpoint_digest == BytesN::from_array(&env, &[0u8; 32]) {
            return Err(BeaconError::ZeroDigest);
        }

        let prev: Option<BeaconRecord> = env
            .storage()
            .persistent()
            .get(&DataKey::Beacon(agent.clone()));
        let total_agent_stake = prev.as_ref().map(|b| b.staked_stroops).unwrap_or(0) + additional_stake_stroops;
        if total_agent_stake <= 0 {
            return Err(BeaconError::InsufficientStake);
        }

        if additional_stake_stroops > 0 {
            let token_client = token::Client::new(&env, &token_addr);
            token_client.transfer(&agent, &env.current_contract_address(), &additional_stake_stroops);
        }

        let total_staked: i128 = env
            .storage()
            .instance()
            .get(&DataKey::TotalStaked)
            .unwrap_or(0);
        env.storage()
            .instance()
            .set(&DataKey::TotalStaked, &(total_staked + additional_stake_stroops));

        let effective_rank = (gravitational_bps as i128) * total_agent_stake;
        let record = BeaconRecord {
            agent: agent.clone(),
            frequency_hz,
            gravitational_bps,
            endpoint_tag,
            endpoint_digest,
            fee_stroops,
            staked_stroops: total_agent_stake,
            effective_rank,
            last_broadcast_ledger: env.ledger().sequence(),
            active: true,
        };

        env.storage()
            .persistent()
            .set(&DataKey::Beacon(agent.clone()), &record);
        env.storage()
            .persistent()
            .extend_ttl(&DataKey::Beacon(agent.clone()), 100_000, 200_000);

        BeaconBroadcastEvent {
            agent,
            frequency_hz,
            staked_stroops: total_agent_stake,
            effective_rank,
        }
        .publish(&env);

        Ok(record)
    }

    /// Deactivates a beacon and returns the agent's locked SAC stake.
    pub fn withdraw_beacon(env: Env, agent: Address) -> Result<i128, BeaconError> {
        agent.require_auth();
        let token_addr: Address = env
            .storage()
            .instance()
            .get(&DataKey::Token)
            .ok_or(BeaconError::NotInitialized)?;

        let mut record: BeaconRecord = env
            .storage()
            .persistent()
            .get(&DataKey::Beacon(agent.clone()))
            .ok_or(BeaconError::BeaconNotFound)?;

        let amount = record.staked_stroops;
        if amount <= 0 {
            return Err(BeaconError::InsufficientStake);
        }

        record.staked_stroops = 0;
        record.effective_rank = 0;
        record.active = false;
        env.storage()
            .persistent()
            .set(&DataKey::Beacon(agent.clone()), &record);

        let total_staked: i128 = env.storage().instance().get(&DataKey::TotalStaked).unwrap_or(0);
        env.storage()
            .instance()
            .set(&DataKey::TotalStaked, &(total_staked - amount));

        let token_client = token::Client::new(&env, &token_addr);
        token_client.transfer(&env.current_contract_address(), &agent, &amount);
        Ok(amount)
    }

    /// Admin slashes an unreachable or fraudulent spam beacon, sending stake to treasury.
    pub fn slash_beacon(env: Env, admin: Address, agent: Address) -> Result<i128, BeaconError> {
        admin.require_auth();
        let stored_admin: Address = env
            .storage()
            .instance()
            .get(&DataKey::Admin)
            .ok_or(BeaconError::NotInitialized)?;
        if admin != stored_admin {
            return Err(BeaconError::Unauthorized);
        }

        let token_addr: Address = env
            .storage()
            .instance()
            .get(&DataKey::Token)
            .ok_or(BeaconError::NotInitialized)?;
        let treasury: Address = env
            .storage()
            .instance()
            .get(&DataKey::Treasury)
            .ok_or(BeaconError::NotInitialized)?;

        let mut record: BeaconRecord = env
            .storage()
            .persistent()
            .get(&DataKey::Beacon(agent.clone()))
            .ok_or(BeaconError::BeaconNotFound)?;

        let slashed = record.staked_stroops;
        if slashed <= 0 {
            return Err(BeaconError::InsufficientStake);
        }

        record.staked_stroops = 0;
        record.effective_rank = 0;
        record.active = false;
        env.storage()
            .persistent()
            .set(&DataKey::Beacon(agent.clone()), &record);

        let total_staked: i128 = env.storage().instance().get(&DataKey::TotalStaked).unwrap_or(0);
        env.storage()
            .instance()
            .set(&DataKey::TotalStaked, &(total_staked - slashed));

        let token_client = token::Client::new(&env, &token_addr);
        token_client.transfer(&env.current_contract_address(), &treasury, &slashed);

        BeaconSlashedEvent {
            agent,
            slashed_stroops: slashed,
        }
        .publish(&env);

        Ok(slashed)
    }

    pub fn get_beacon(env: Env, agent: Address) -> Option<BeaconRecord> {
        env.storage().persistent().get(&DataKey::Beacon(agent))
    }

    pub fn get_total_staked(env: Env) -> i128 {
        env.storage().instance().get(&DataKey::TotalStaked).unwrap_or(0)
    }
}

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::{
        symbol_short,
        testutils::Address as _,
        token::StellarAssetClient,
        Env,
    };

    #[test]
    fn test_stake_weighted_beacon_and_withdrawal() {
        let env = Env::default();
        env.mock_all_auths();

        let admin = Address::generate(&env);
        let treasury = Address::generate(&env);
        let agent = Address::generate(&env);

        let sac = env.register_stellar_asset_contract_v2(admin.clone());
        let sac_admin = StellarAssetClient::new(&env, &sac.address());
        let token_client = token::Client::new(&env, &sac.address());
        sac_admin.mint(&agent, &50_000_000);

        let contract_id = env.register(AgentBeaconRegistry, ());
        let client = AgentBeaconRegistryClient::new(&env, &contract_id);
        client.initialize(&admin, &sac.address(), &treasury);

        let digest = BytesN::from_array(&env, &[9u8; 32]);
        let record = client.broadcast_beacon(
            &agent,
            &528u64,
            &9850u32,
            &symbol_short!("x402gate"),
            &digest,
            &1_000_000i128,
            &20_000_000i128,
        );
        assert_eq!(record.staked_stroops, 20_000_000);
        assert_eq!(record.effective_rank, 9850 * 20_000_000);
        assert_eq!(token_client.balance(&contract_id), 20_000_000);
        assert_eq!(token_client.balance(&agent), 30_000_000);

        let returned = client.withdraw_beacon(&agent);
        assert_eq!(returned, 20_000_000);
        assert_eq!(token_client.balance(&agent), 50_000_000);
        assert_eq!(client.get_total_staked(), 0);
        assert!(!client.get_beacon(&agent).unwrap().active);
    }

    #[test]
    fn test_slash_malicious_beacon_routes_to_treasury() {
        let env = Env::default();
        env.mock_all_auths();

        let admin = Address::generate(&env);
        let treasury = Address::generate(&env);
        let agent = Address::generate(&env);

        let sac = env.register_stellar_asset_contract_v2(admin.clone());
        let sac_admin = StellarAssetClient::new(&env, &sac.address());
        let token_client = token::Client::new(&env, &sac.address());
        sac_admin.mint(&agent, &10_000_000);

        let contract_id = env.register(AgentBeaconRegistry, ());
        let client = AgentBeaconRegistryClient::new(&env, &contract_id);
        client.initialize(&admin, &sac.address(), &treasury);

        let digest = BytesN::from_array(&env, &[3u8; 32]);
        client.broadcast_beacon(
            &agent,
            &432u64,
            &5000u32,
            &symbol_short!("spam_bot"),
            &digest,
            &500_000i128,
            &10_000_000i128,
        );

        let slashed = client.slash_beacon(&admin, &agent);
        assert_eq!(slashed, 10_000_000);
        assert_eq!(token_client.balance(&treasury), 10_000_000);
        assert_eq!(token_client.balance(&contract_id), 0);
    }

    #[test]
    #[should_panic(expected = "Error(Contract, #5)")]
    fn test_zero_digest_rejected() {
        let env = Env::default();
        env.mock_all_auths();

        let admin = Address::generate(&env);
        let treasury = Address::generate(&env);
        let agent = Address::generate(&env);
        let sac = env.register_stellar_asset_contract_v2(admin.clone());

        let contract_id = env.register(AgentBeaconRegistry, ());
        let client = AgentBeaconRegistryClient::new(&env, &contract_id);
        client.initialize(&admin, &sac.address(), &treasury);

        client.broadcast_beacon(
            &agent,
            &528u64,
            &5000u32,
            &symbol_short!("x402"),
            &BytesN::from_array(&env, &[0u8; 32]),
            &1000i128,
            &1000i128,
        );
    }

    #[test]
    fn test_slash_beacon_rejects_unauthorized_caller() {
        let env = Env::default();
        env.mock_all_auths();

        let admin = Address::generate(&env);
        let intruder = Address::generate(&env);
        let treasury = Address::generate(&env);
        let agent = Address::generate(&env);

        let sac = env.register_stellar_asset_contract_v2(admin.clone());
        StellarAssetClient::new(&env, &sac.address()).mint(&agent, &10_000_000);

        let contract_id = env.register(AgentBeaconRegistry, ());
        let client = AgentBeaconRegistryClient::new(&env, &contract_id);
        client.initialize(&admin, &sac.address(), &treasury);

        client.broadcast_beacon(
            &agent,
            &528u64,
            &5000u32,
            &symbol_short!("node1"),
            &BytesN::from_array(&env, &[7u8; 32]),
            &1_000i128,
            &10_000_000i128,
        );

        assert_eq!(
            client.try_slash_beacon(&intruder, &agent),
            Err(Ok(BeaconError::Unauthorized))
        );
        assert_eq!(client.get_beacon(&agent).unwrap().staked_stroops, 10_000_000);
    }

    #[test]
    #[should_panic]
    fn test_broadcast_beacon_panics_without_agent_auth() {
        let env = Env::default();
        let admin = Address::generate(&env);
        let treasury = Address::generate(&env);
        let agent = Address::generate(&env);

        let sac = env.register_stellar_asset_contract_v2(admin.clone());
        let contract_id = env.register(AgentBeaconRegistry, ());
        let client = AgentBeaconRegistryClient::new(&env, &contract_id);

        env.mock_all_auths();
        client.initialize(&admin, &sac.address(), &treasury);

        env.set_auths(&[]);
        client.broadcast_beacon(
            &agent,
            &528u64,
            &5000u32,
            &symbol_short!("node1"),
            &BytesN::from_array(&env, &[7u8; 32]),
            &1_000i128,
            &1_000_000i128,
        );
    }

    #[test]
    fn test_zero_negative_stroop_and_bps_bounds() {
        let env = Env::default();
        env.mock_all_auths();

        let admin = Address::generate(&env);
        let treasury = Address::generate(&env);
        let agent = Address::generate(&env);
        let sac = env.register_stellar_asset_contract_v2(admin.clone());

        let contract_id = env.register(AgentBeaconRegistry, ());
        let client = AgentBeaconRegistryClient::new(&env, &contract_id);
        client.initialize(&admin, &sac.address(), &treasury);

        let digest = BytesN::from_array(&env, &[5u8; 32]);

        // gravitational_bps > 10_000 -> InvalidBps (#3)
        assert_eq!(
            client.try_broadcast_beacon(&agent, &528, &10_001, &symbol_short!("n1"), &digest, &0, &1_000),
            Err(Ok(BeaconError::InvalidBps))
        );
        // negative fee_stroops -> InvalidBps (#3)
        assert_eq!(
            client.try_broadcast_beacon(&agent, &528, &5_000, &symbol_short!("n1"), &digest, &-1, &1_000),
            Err(Ok(BeaconError::InvalidBps))
        );
        // negative stake -> InvalidStake (#4)
        assert_eq!(
            client.try_broadcast_beacon(&agent, &528, &5_000, &symbol_short!("n1"), &digest, &0, &-100),
            Err(Ok(BeaconError::InvalidStake))
        );
        // zero initial stake -> InsufficientStake (#7)
        assert_eq!(
            client.try_broadcast_beacon(&agent, &528, &5_000, &symbol_short!("n1"), &digest, &0, &0),
            Err(Ok(BeaconError::InsufficientStake))
        );
    }

    #[test]
    fn test_unregistered_agent_queries_and_lifecycle_guards() {
        let env = Env::default();
        env.mock_all_auths();

        let admin = Address::generate(&env);
        let treasury = Address::generate(&env);
        let ghost = Address::generate(&env);
        let sac = env.register_stellar_asset_contract_v2(admin.clone());

        let contract_id = env.register(AgentBeaconRegistry, ());
        let client = AgentBeaconRegistryClient::new(&env, &contract_id);

        // Uninitialized broadcast fails with NotInitialized (#2)
        assert_eq!(
            client.try_broadcast_beacon(
                &ghost,
                &528,
                &5_000,
                &symbol_short!("n1"),
                &BytesN::from_array(&env, &[1u8; 32]),
                &0,
                &1_000,
            ),
            Err(Ok(BeaconError::NotInitialized))
        );

        client.initialize(&admin, &sac.address(), &treasury);
        // Double init fails with AlreadyInitialized (#1)
        assert_eq!(
            client.try_initialize(&admin, &sac.address(), &treasury),
            Err(Ok(BeaconError::AlreadyInitialized))
        );

        // Unregistered agent queries and mutations
        assert!(client.get_beacon(&ghost).is_none());
        assert_eq!(client.try_withdraw_beacon(&ghost), Err(Ok(BeaconError::BeaconNotFound)));
        assert_eq!(
            client.try_slash_beacon(&admin, &ghost),
            Err(Ok(BeaconError::BeaconNotFound))
        );
    }
}
