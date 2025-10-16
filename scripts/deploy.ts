import { ethers } from "hardhat";

async function main() {
  const C = await ethers.getContractFactory("OnchainResumeNFT");
  const c = await C.deploy();
  await c.deployed();
  console.log("OnchainResumeNFT deployed to:", c.address);
}

main().catch((e) => { console.error(e); process.exit(1); });
