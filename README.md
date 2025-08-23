# Safe Guardian

A comprehensive smart contract guardian for Safe (formerly Gnosis Safe) that provides advanced transaction monitoring, control capabilities, and automated alerting. This guardian can pause transactions, block specific addresses, set transfer limits, manage allowlists/blocklists, and integrate with Gelato Web3 Functions for automated monitoring.

## 🛡️ Features

### Core Guardian Features
- **Transaction Pausing**: Emergency pause functionality to stop all Safe transactions
- **Address Blocking**: Block specific recipient addresses from receiving funds
- **Transfer Limits**: Set maximum transfer amounts with allowlist exceptions
- **DelegateCall Protection**: Automatically blocks delegatecall operations for security
- **Allowlist Management**: Whitelist specific addresses to bypass transfer limits
- **Owner Controls**: Comprehensive admin functions for guardian management

### Automation & Monitoring
- **Gelato Web3 Function Integration**: Automated monitoring and alerting
- **Slack Webhook Alerts**: Real-time notifications when guardian is paused
- **Balance Threshold Monitoring**: Automatic pausing when Safe balance exceeds limits
- **Non-blocking Alerts**: Webhook failures don't prevent guardian operations

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Hardhat
- A wallet with ETH for deployment (Sepolia testnet or mainnet)
- Gelato Web3 Functions account (for automation features)
- Slack workspace (optional, for webhook alerts)

## 🚀 Quick Start

### 1. Installation

```bash
git clone https://github.com/goksualc/safe-guardian.git
cd safe-guardian
npm install
```

### 2. Environment Setup

Create a `.env` file:
```bash
cp .env.example .env
```

Add your configuration:
```env
SEPOLIA_RPC=your_sepolia_rpc_url
PRIVATE_KEY=your_private_key
```

### 3. Deploy Guardian

```bash
npx hardhat run scripts/deployGuardian.js --network sepolia
```

### 4. Deploy Web3 Function (Optional)

```bash
cd web3-functions/safe-guardian-monitor
npm install
npm run build
npm run deploy
```

## 🔧 Configuration

### Project Configuration
- **Solidity Version**: 0.8.28
- **Network Support**: Sepolia testnet, Hardhat local network, Mainnet
- **Safe Contracts**: Integrated with @safe-global/safe-contracts v1.4.1-2
- **TypeScript**: Full TypeScript support with generated type definitions

### Guardian Configuration
The guardian supports various security parameters:
- Transfer limits (in wei)
- Allowlist/blocklist management
- Pause/unpause functionality
- Dedicated message sender for automation

## 📜 Smart Contract Architecture

### SafeGuardian.sol

The main guardian contract implements Safe's `BaseGuard` interface and provides comprehensive transaction validation.

#### Core Functions

| Function | Description |
|----------|-------------|
| `checkTransaction()` | Validates transactions before execution |
| `setPaused()` | Pause/unpause the guardian |
| `setMaxTransfer()` | Set maximum transfer limit |
| `setAllow()` | Manage allowlist |
| `setBlock()` | Manage blocklist |
| `setDedicatedMsgSender()` | Set authorized caller for automation |

#### Security Features

- **DelegateCall Blocking**: Prevents delegatecall operations for enhanced security
- **Transfer Limits**: Configurable maximum transfer amounts with allowlist exceptions
- **Address Filtering**: Block specific recipient addresses
- **Emergency Pause**: Immediate transaction stopping capability
- **Access Control**: Owner-only admin functions with dedicated message sender support

## 🚀 Deployment Guide

### Deploy to Sepolia Testnet

1. **Configure Environment**:
```bash
# Ensure .env is set up with your credentials
SEPOLIA_RPC=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
PRIVATE_KEY=your_private_key_here
```

2. **Deploy Guardian**:
```bash
npx hardhat run scripts/deployGuardian.js --network sepolia
```

3. **Verify Contract** (Optional):
```bash
npx hardhat verify --network sepolia DEPLOYED_ADDRESS "OWNER_ADDRESS"
```

### Deploy to Local Network

```bash
npx hardhat run scripts/deployGuardian.js --network hardhat
```

### Check Deployment Status

```bash
npx hardhat run scripts/whoami.ts --network sepolia
```

## 🔗 Safe Integration

### Step-by-Step Setup

1. **Deploy Guardian Contract** (see deployment guide above)

2. **Configure Safe Interface**:
   - Open your Safe interface
   - Navigate to Settings → Guard
   - Add the deployed SafeGuardian contract address

3. **Configure Guardian Settings**:
```javascript
// Set maximum transfer limit (1 ETH)
await guardian.setMaxTransfer(ethers.parseEther("1.0"));

// Add trusted address to allowlist
await guardian.setAllow("0x1234...", true);

// Block suspicious address
await guardian.setBlock("0x5678...", true);

// Set Gelato task as authorized caller
await guardian.setDedicatedMsgSender("0xGELATO_TASK_ADDRESS");
```

### Guardian Configuration Examples

#### Basic Security Setup
```javascript
// Conservative settings for high-value Safes
await guardian.setMaxTransfer(ethers.parseEther("0.1")); // 0.1 ETH limit
await guardian.setBlock("0xSUSPICIOUS_ADDRESS", true);
```

#### Flexible Configuration
```javascript
// More permissive settings with allowlist
await guardian.setMaxTransfer(ethers.parseEther("5.0")); // 5 ETH limit
await guardian.setAllow("0xTRUSTED_DEX", true);
await guardian.setAllow("0xTRUSTED_BRIDGE", true);
```

## 🤖 Gelato Web3 Function Integration

The project includes a powerful Gelato Web3 Function for automated monitoring and alerting.

### 🚨 Key Features

- **Automatic Monitoring**: Continuously monitors Safe Guardian state
- **Balance Threshold Alerts**: Pauses guardian when Safe balance exceeds threshold
- **Slack Webhook Integration**: Real-time notifications when guardian is paused
- **Non-blocking Alerts**: Webhook failures don't prevent guardian pausing
- **Configurable Intervals**: Adjustable monitoring frequency
- **State Persistence**: Remembers last check time to prevent duplicate actions

### 🚀 Web3 Function Setup

#### 1. Deploy Function

```bash
cd web3-functions/safe-guardian-monitor
npm install
npm run build
npm run deploy
```

#### 2. Configure Task Parameters

```json
{
  "GUARDIAN_ADDRESS": "0x1234...",
  "SAFE_ADDRESS": "0x5678...",
  "RPC_URL": "https://eth-mainnet.alchemyapi.io/v2/YOUR_KEY",
  "PAUSE_THRESHOLD_ETH": "1.0",
  "MONITOR_INTERVAL_SECONDS": "300"
}
```

#### 3. Add Webhook Secret (Recommended)

```json
{
  "SLACK_WEBHOOK": "https://hooks.slack.com/services/YOUR_WORKSPACE/YOUR_CHANNEL/YOUR_WEBHOOK_TOKEN"
}
```

### 🔗 Slack Integration

#### Webhook Setup
1. Create a Slack app in your workspace
2. Enable Incoming Webhooks
3. Create a webhook URL
4. Add as secret in Gelato task

#### Alert Examples
```
🚨 SAFE 0x1234... paused: Safe balance (2.5 ETH) exceeds threshold (1.0 ETH)
```

### 📊 Monitoring Logic

The Web3 Function follows this workflow:

1. **State Check**: Reads current guardian pause status and configuration
2. **Balance Monitoring**: Checks if Safe balance exceeds threshold
3. **Alert Dispatch**: Sends webhook notification (if configured)
4. **Action Execution**: Calls `setPaused(true, reason)` on guardian
5. **State Update**: Stores execution timestamp and reason

### 🔧 Advanced Configuration

#### Custom Thresholds
```json
{
  "PAUSE_THRESHOLD_ETH": "5.0",
  "MONITOR_INTERVAL_SECONDS": "600"
}
```

#### Multiple Safes
Deploy separate tasks for different Safes with different thresholds.

## 🛠️ Development

### Build Commands

```bash
# Compile contracts
npx hardhat compile

# Run tests
npx hardhat test

# Start local node
npx hardhat node

# Type checking
npx tsc --noEmit
```

### Development Workflow

1. **Local Development**:
```bash
npx hardhat node
npx hardhat run scripts/deployGuardian.js --network hardhat
```

2. **Testing**:
```bash
npx hardhat test
```

3. **Deployment**:
```bash
npx hardhat run scripts/deployGuardian.js --network sepolia
```

### Contract Verification

```bash
npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS "OWNER_ADDRESS"
```

## 📁 Project Structure

```
safe-guardian/
├── contracts/
│   └── SafeGuardian.sol              # Main guardian contract
├── scripts/
│   ├── deployGuardian.js             # Deployment script
│   └── whoami.ts                     # Account info script
├── web3-functions/
│   └── safe-guardian-monitor/        # Gelato Web3 Function
│       ├── index.ts                  # Main function logic
│       ├── schema.json               # Function configuration
│       ├── package.json              # Dependencies
│       └── README.md                 # Function documentation
├── typechain-types/                  # Generated TypeScript types
├── hardhat.config.ts                 # Hardhat configuration
├── tsconfig.json                     # TypeScript configuration
├── package.json                      # Dependencies
└── README.md                         # This file
```

## 🔒 Security Considerations

### Best Practices

- **Private Key Security**: Never commit `.env` files or expose private keys
- **Guardian Permissions**: Only the owner can modify guardian settings
- **Transfer Limits**: Set appropriate limits based on your risk tolerance
- **Regular Monitoring**: Monitor guardian events and adjust settings as needed
- **Webhook Security**: Use secrets for webhook URLs, not userArgs
- **Network Security**: Use secure RPC endpoints and verify contract addresses

### Risk Management

- **Start Conservative**: Begin with low transfer limits and strict settings
- **Gradual Relaxation**: Gradually increase limits as you gain confidence
- **Regular Reviews**: Periodically review and update guardian settings
- **Backup Plans**: Have manual override procedures for emergency situations

## 🚨 Troubleshooting

### Common Issues

1. **Guardian Not Pausing**:
   - Check if `dedicatedMsgSender` is set correctly
   - Verify task has sufficient gas
   - Check RPC endpoint connectivity

2. **Webhook Not Sending**:
   - Verify webhook URL format
   - Check network connectivity
   - Review Gelato task logs

3. **Permission Errors**:
   - Ensure guardian contract allows task address
   - Verify owner permissions
   - Check contract deployment

### Debug Mode

Enable detailed logging by checking Gelato task execution logs and Hardhat console output.

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Add tests if applicable
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### Development Guidelines

- Follow existing code style and patterns
- Add comprehensive tests for new features
- Update documentation for any changes
- Ensure all tests pass before submitting PR

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⚠️ Disclaimer

This software is provided "as is" without warranty. Use at your own risk. Always test thoroughly on testnets before deploying to mainnet. The authors are not responsible for any financial losses or damages resulting from the use of this software.

## 🔗 Useful Links

- [Safe Documentation](https://docs.safe.global/)
- [Hardhat Documentation](https://hardhat.org/docs)
- [Gelato Web3 Functions](https://docs.gelato.network/developer-services/web3-functions)
- [Ethereum Development](https://ethereum.org/developers/)
- [Slack API Documentation](https://api.slack.com/messaging/webhooks)

## 📞 Support

For support and questions:
- Open an issue on GitHub
- Check the documentation in `web3-functions/safe-guardian-monitor/README.md`
- Review the troubleshooting section above

