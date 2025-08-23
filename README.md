# Safe Guardian

A smart contract guardian for Safe (formerly Gnosis Safe) that provides transaction monitoring and control capabilities. This guardian can pause transactions, block specific addresses, set transfer limits, and manage allowlists/blocklists.

## 🛡️ Features

- **Transaction Pausing**: Emergency pause functionality to stop all Safe transactions
- **Address Blocking**: Block specific recipient addresses from receiving funds
- **Transfer Limits**: Set maximum transfer amounts with allowlist exceptions
- **DelegateCall Protection**: Automatically blocks delegatecall operations for security
- **Allowlist Management**: Whitelist specific addresses to bypass transfer limits
- **Owner Controls**: Comprehensive admin functions for guardian management

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Hardhat
- A wallet with ETH for deployment (Sepolia testnet or mainnet)

## 🚀 Installation

1. Clone the repository:
```bash
git clone https://github.com/goksualc/safe-guardian.git
cd safe-guardian
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

4. Add your environment variables to `.env`:
```env
SEPOLIA_RPC=your_sepolia_rpc_url
PRIVATE_KEY=your_private_key
```

## 🔧 Configuration

The project uses the following configuration:

- **Solidity Version**: 0.8.28
- **Network Support**: Sepolia testnet, Hardhat local network
- **Safe Contracts**: Integrated with @safe-global/safe-contracts v1.4.1-2

## 📜 Smart Contract

### SafeGuardian.sol

The main guardian contract that implements Safe's `BaseGuard` interface.

#### Key Functions:

- `checkTransaction()`: Validates transactions before execution
- `setPaused()`: Pause/unpause the guardian
- `setMaxTransfer()`: Set maximum transfer limit
- `setAllow()`: Manage allowlist
- `setBlock()`: Manage blocklist
- `setDedicatedMsgSender()`: Set authorized caller for guardian operations

#### Security Features:

- **DelegateCall Blocking**: Prevents delegatecall operations
- **Transfer Limits**: Configurable maximum transfer amounts
- **Address Filtering**: Block specific recipient addresses
- **Emergency Pause**: Immediate transaction stopping capability

## 🚀 Deployment

### Deploy to Sepolia Testnet

1. Ensure your `.env` file is configured with your Sepolia RPC and private key
2. Run the deployment script:

```bash
npx hardhat run scripts/deployGuardian.js --network sepolia
```

### Deploy to Local Network

```bash
npx hardhat run scripts/deployGuardian.js --network hardhat
```

### Check Account Information

```bash
npx hardhat run scripts/whoami.ts --network sepolia
```

## 🔗 Integration with Safe

After deploying the guardian:

1. **Set Guardian**: In your Safe interface, go to Settings → Guard
2. **Add Guardian**: Enter the deployed SafeGuardian contract address
3. **Configure**: Use the guardian's admin functions to set up your security rules

### Guardian Configuration Example:

```javascript
// Set maximum transfer limit (in wei)
await guardian.setMaxTransfer(ethers.parseEther("1.0"));

// Add address to allowlist (bypasses transfer limits)
await guardian.setAllow("0x...", true);

// Block specific address
await guardian.setBlock("0x...", true);

// Set dedicated message sender (for automation)
await guardian.setDedicatedMsgSender("0x...");
```

## 🤖 Gelato Web3 Function Integration

The project includes a Gelato Web3 Function for automated monitoring and alerting:

### Features:
- **Automatic Monitoring**: Continuously monitors Safe Guardian state
- **Balance Threshold Alerts**: Pauses guardian when Safe balance exceeds threshold
- **Slack Webhook Integration**: Sends notifications when guardian is paused
- **Non-blocking Alerts**: Webhook failures don't prevent guardian pausing

### Quick Setup:

1. **Deploy Web3 Function**:
```bash
cd web3-functions/safe-guardian-monitor
npm install
npm run build
npm run deploy
```

2. **Configure Task Parameters**:
```json
{
  "GUARDIAN_ADDRESS": "0x...",
  "SAFE_ADDRESS": "0x...",
  "RPC_URL": "https://...",
  "PAUSE_THRESHOLD_ETH": "1.0"
}
```

3. **Add Webhook Secret**:
```json
{
  "SLACK_WEBHOOK": "https://hooks.slack.com/services/..."
}
```

For detailed Web3 Function documentation, see [`web3-functions/safe-guardian-monitor/README.md`](web3-functions/safe-guardian-monitor/README.md).

## 🛠️ Development

### Compile Contracts

```bash
npx hardhat compile
```

### Run Tests

```bash
npx hardhat test
```

### Start Local Node

```bash
npx hardhat node
```

### Verify Contract (Sepolia)

```bash
npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS "OWNER_ADDRESS"
```

## 📁 Project Structure

```
safe-guardian/
├── contracts/
│   └── SafeGuardian.sol          # Main guardian contract
├── scripts/
│   ├── deployGuardian.js         # Deployment script
│   └── whoami.ts                 # Account info script
├── web3-functions/
│   └── safe-guardian-monitor/    # Gelato Web3 Function
│       ├── index.ts              # Main function logic
│       ├── schema.json           # Function configuration
│       ├── package.json          # Dependencies
│       └── README.md             # Function documentation
├── hardhat.config.ts             # Hardhat configuration
├── tsconfig.json                 # TypeScript configuration
├── package.json                  # Dependencies
└── README.md                     # This file
```

## 🔒 Security Considerations

- **Private Key Security**: Never commit your `.env` file or expose private keys
- **Guardian Permissions**: Only the owner can modify guardian settings
- **Transfer Limits**: Set appropriate limits based on your risk tolerance
- **Regular Monitoring**: Monitor guardian events and adjust settings as needed

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## ⚠️ Disclaimer

This software is provided "as is" without warranty. Use at your own risk. Always test thoroughly on testnets before deploying to mainnet.

## 🔗 Links

- [Safe Documentation](https://docs.safe.global/)
- [Hardhat Documentation](https://hardhat.org/docs)
- [Ethereum Development](https://ethereum.org/developers/)

