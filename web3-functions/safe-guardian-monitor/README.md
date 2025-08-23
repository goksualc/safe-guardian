# Safe Guardian Monitor Web3 Function

A Gelato Web3 Function that monitors Safe Guardian contracts and automatically pauses them when certain conditions are met, with optional webhook alerts.

## 🚨 Features

- **Automatic Monitoring**: Continuously monitors Safe Guardian contract state
- **Balance Threshold**: Pauses guardian when Safe balance exceeds configured threshold
- **Webhook Alerts**: Sends Slack notifications when guardian is paused
- **Non-blocking**: Webhook failures don't prevent guardian pausing
- **Configurable**: Adjustable monitoring intervals and thresholds

## 📋 Prerequisites

- Gelato Web3 Functions account
- Deployed SafeGuardian contract
- Safe contract address
- RPC URL for the target network
- Slack webhook URL (optional)

## 🔧 Configuration

### Required Parameters

- `GUARDIAN_ADDRESS`: Address of the deployed SafeGuardian contract
- `SAFE_ADDRESS`: Address of the Safe contract to monitor
- `RPC_URL`: RPC endpoint for the blockchain network

### Optional Parameters

- `PAUSE_THRESHOLD_ETH`: ETH threshold to trigger pause (default: 1.0)
- `MONITOR_INTERVAL_SECONDS`: Check interval in seconds (default: 300)
- `SLACK_WEBHOOK`: Slack webhook URL for alerts

### Secrets (Recommended)

- `SLACK_WEBHOOK`: Slack webhook URL (preferred over userArgs for security)

## 🚀 Deployment

### 1. Build the Web3 Function

```bash
cd web3-functions/safe-guardian-monitor
npm install
npm run build
```

### 2. Deploy to Gelato

```bash
npm run deploy
```

### 3. Configure Task

Set up the task with the following parameters:

```json
{
  "GUARDIAN_ADDRESS": "0x...",
  "SAFE_ADDRESS": "0x...",
  "RPC_URL": "https://...",
  "PAUSE_THRESHOLD_ETH": "1.0",
  "MONITOR_INTERVAL_SECONDS": "300"
}
```

And add the webhook as a secret:

```json
{
  "SLACK_WEBHOOK": "https://hooks.slack.com/services/..."
}
```

## 🔗 Webhook Integration

### Slack Webhook Setup

1. Create a Slack app in your workspace
2. Enable Incoming Webhooks
3. Create a webhook URL
4. Add the webhook URL as a secret in your Gelato task

### Webhook Message Format

When the guardian is paused, the webhook sends:

```json
{
  "text": "🚨 SAFE 0x... paused: Safe balance (2.5 ETH) exceeds threshold (1.0 ETH)"
}
```

## 📊 Monitoring Logic

The Web3 Function:

1. **Checks Guardian State**: Reads current pause status and configuration
2. **Monitors Safe Balance**: Checks if balance exceeds threshold
3. **Sends Webhook Alert**: If configured, sends non-blocking alert
4. **Executes Pause**: Calls `setPaused(true, reason)` on guardian
5. **Updates State**: Stores last check time and pause reason

## 🛡️ Security Features

- **Non-blocking Webhooks**: Alert failures don't prevent guardian pausing
- **Error Handling**: Comprehensive error catching and logging
- **Rate Limiting**: Configurable monitoring intervals
- **State Management**: Persistent task state to prevent duplicate actions

## 🔍 Logging

The function provides detailed console logs:

```
Guardian state: paused=false, maxTransfer=1.0 ETH
Safe balance: 2.5 ETH
Preparing to pause guardian: Safe balance (2.5 ETH) exceeds threshold (1.0 ETH)
Webhook alert sent successfully
```

## 📝 Example Usage

### Basic Configuration

```javascript
// Minimal configuration
{
  "GUARDIAN_ADDRESS": "0x1234...",
  "SAFE_ADDRESS": "0x5678...",
  "RPC_URL": "https://eth-mainnet.alchemyapi.io/v2/..."
}
```

### Advanced Configuration

```javascript
// With custom thresholds and webhook
{
  "GUARDIAN_ADDRESS": "0x1234...",
  "SAFE_ADDRESS": "0x5678...",
  "RPC_URL": "https://eth-mainnet.alchemyapi.io/v2/...",
  "PAUSE_THRESHOLD_ETH": "5.0",
  "MONITOR_INTERVAL_SECONDS": "600"
}
```

## 🚨 Alert Examples

### Balance Threshold Exceeded
```
🚨 SAFE 0x1234... paused: Safe balance (6.2 ETH) exceeds threshold (5.0 ETH)
```

### Custom Alert Message
The webhook message includes:
- Safe address
- Pause reason
- Current balance
- Threshold value

## 🔧 Troubleshooting

### Common Issues

1. **Webhook Not Sending**: Check webhook URL validity and network connectivity
2. **Task Not Executing**: Verify RPC URL and contract addresses
3. **Permission Errors**: Ensure guardian contract allows the task address

### Debug Mode

Enable debug logging by checking the Gelato task logs for detailed execution information.

## 📄 License

MIT License - see main project LICENSE file.
