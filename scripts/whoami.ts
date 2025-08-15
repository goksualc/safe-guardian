import { ethers, network } from "hardhat";

async function main() {
  const [signer] = await ethers.getSigners();
  console.log("Network:", network.name);
  console.log("Signer:", await signer.getAddress());
  console.log("Balance (ETH):", ethers.formatEther(await ethers.provider.getBalance(await signer.getAddress())));
}
main().catch((e)=>{ console.error(e); process.exit(1); });
