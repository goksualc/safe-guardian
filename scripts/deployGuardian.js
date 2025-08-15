// scripts/deployGuardian.js
const { ethers, network } = require("hardhat");

async function main() {
  console.log("== Deploy started ==");
  console.log("Network:", network.name);

  const [deployer] = await ethers.getSigners();
  const addr = await deployer.getAddress();
  const bal  = await ethers.provider.getBalance(addr);

  console.log("Deployer:", addr);
  console.log("Balance (ETH):", ethers.formatEther(bal));

  const Guardian = await ethers.getContractFactory("SafeGuardian");
  const guardian = await Guardian.deploy(addr);
  await guardian.waitForDeployment();

  const deployedAt = await guardian.getAddress();
  console.log("Guardian address:", deployedAt);
  console.log("Deploy tx:", guardian.deploymentTransaction().hash);

  const rcpt = await guardian.deploymentTransaction().wait();
  console.log("Mined in block:", rcpt.blockNumber);
  console.log("== Deploy finished ==");
}

main().catch((e) => { console.error("Deploy error:", e); process.exit(1); });
