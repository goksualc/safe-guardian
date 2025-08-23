import { Web3FunctionBuilder } from "@gelatonetwork/web3-functions-sdk";
import { Web3FunctionContext } from "@gelatonetwork/web3-functions-sdk";
import { ethers } from "ethers";

// Import the SafeGuardian contract ABI
const SafeGuardianABI = [
  "function paused() view returns (bool)",
  "function maxTransfer() view returns (uint256)",
  "function allowlist(address) view returns (bool)",
  "function blocklist(address) view returns (bool)",
  "function setPaused(bool, string) external",
  "function owner() view returns (address)",
  "function dedicatedMsgSender() view returns (address)"
];

interface UserArgs {
  SLACK_WEBHOOK?: string;
  GUARDIAN_ADDRESS: string;
  SAFE_ADDRESS: string;
  RPC_URL: string;
  PAUSE_THRESHOLD_ETH?: string;
  MONITOR_INTERVAL_SECONDS?: string;
}

interface TaskState {
  lastCheck: number;
  lastPauseReason?: string;
}

export const run = async (context: Web3FunctionContext) => {
  const { userArgs, secrets, storage } = context;

  // Parse user arguments
  const args: UserArgs = {
    GUARDIAN_ADDRESS: userArgs.GUARDIAN_ADDRESS as string,
    SAFE_ADDRESS: userArgs.SAFE_ADDRESS as string,
    RPC_URL: userArgs.RPC_URL as string,
    PAUSE_THRESHOLD_ETH: userArgs.PAUSE_THRESHOLD_ETH as string || "1.0",
    MONITOR_INTERVAL_SECONDS: userArgs.MONITOR_INTERVAL_SECONDS as string || "300",
    SLACK_WEBHOOK: (userArgs.SLACK_WEBHOOK as string) || (secrets.SLACK_WEBHOOK as string)
  };

  // Validate required arguments
  if (!args.GUARDIAN_ADDRESS || !args.SAFE_ADDRESS || !args.RPC_URL) {
    throw new Error("Missing required arguments: GUARDIAN_ADDRESS, SAFE_ADDRESS, RPC_URL");
  }

  // Get task state
  const taskState: TaskState = await storage.get("taskState") || { lastCheck: 0 };

  // Check if enough time has passed since last check
  const now = Date.now();
  const intervalMs = parseInt(args.MONITOR_INTERVAL_SECONDS) * 1000;
  
  if (now - taskState.lastCheck < intervalMs) {
    console.log("Skipping check - too soon since last execution");
    return { canExec: false, callData: [] };
  }

  // Connect to provider
  const provider = new ethers.JsonRpcProvider(args.RPC_URL);
  const guardian = new ethers.Contract(args.GUARDIAN_ADDRESS, SafeGuardianABI, provider);

  try {
    // Check current guardian state
    const [paused, maxTransfer, owner, dedicatedMsgSender] = await Promise.all([
      guardian.paused(),
      guardian.maxTransfer(),
      guardian.owner(),
      guardian.dedicatedMsgSender()
    ]);

    console.log(`Guardian state: paused=${paused}, maxTransfer=${ethers.formatEther(maxTransfer)} ETH`);

    // Check Safe balance
    const safeBalance = await provider.getBalance(args.SAFE_ADDRESS);
    const safeBalanceEth = ethers.formatEther(safeBalance);
    console.log(`Safe balance: ${safeBalanceEth} ETH`);

    // Determine if we should pause
    let shouldPause = false;
    let pauseReason = "";

    // Check if balance exceeds threshold
    const thresholdWei = ethers.parseEther(args.PAUSE_THRESHOLD_ETH);
    if (safeBalance > thresholdWei) {
      shouldPause = true;
      pauseReason = `Safe balance (${safeBalanceEth} ETH) exceeds threshold (${args.PAUSE_THRESHOLD_ETH} ETH)`;
    }

    // Check if already paused
    if (paused) {
      console.log("Guardian is already paused");
      return { canExec: false, callData: [] };
    }

    // If we should pause, prepare the transaction
    if (shouldPause) {
      console.log(`Preparing to pause guardian: ${pauseReason}`);

      // Send webhook alert if configured
      if (args.SLACK_WEBHOOK) {
        try {
          const webhookPayload = {
            text: `🚨 SAFE ${args.SAFE_ADDRESS} paused: ${pauseReason}`
          };

          const response = await fetch(args.SLACK_WEBHOOK, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(webhookPayload)
          });

          if (response.ok) {
            console.log("Webhook alert sent successfully");
          } else {
            console.log(`Webhook alert failed: ${response.status} ${response.statusText}`);
          }
        } catch (error) {
          console.log(`Webhook alert error: ${error}`);
          // Continue execution even if webhook fails
        }
      }

      // Prepare the pause transaction
      const pauseData = guardian.interface.encodeFunctionData("setPaused", [true, pauseReason]);

      // Update task state
      taskState.lastCheck = now;
      taskState.lastPauseReason = pauseReason;
      await storage.set("taskState", taskState);

      return {
        canExec: true,
        callData: [
          {
            to: args.GUARDIAN_ADDRESS,
            data: pauseData,
            value: "0"
          }
        ]
      };
    }

    // Update task state
    taskState.lastCheck = now;
    await storage.set("taskState", taskState);

    console.log("No action needed - continuing monitoring");
    return { canExec: false, callData: [] };

  } catch (error) {
    console.error("Error monitoring guardian:", error);
    throw error;
  }
};

// Build the Web3 Function
export const build = new Web3FunctionBuilder()
  .setRun(run)
  .build();
