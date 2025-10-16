import { ethers } from "hardhat";

const CONTRACT = process.env.CONTRACT_ADDRESS!;
type Profile = readonly [string,string,string,string,string,string,string,boolean];

async function main() {
  const [signer] = await ethers.getSigners();
  const c = await ethers.getContractAt("OnchainResumeNFT", CONTRACT, signer);

  const p: Profile = [
    "Jason Dorman",
    "RebelVic.eth",
    "DevOps & FinTech Engineer",
    "github.com/jasondorman",
    "https://www.linkedin.com/in/jasondorman/",
    "DevOps lead, Duke MEng FinTech.",
    "Solidity, Hardhat, Base, DeFi, Python, AWS, K8s",
    false
  ];

  // Compute tokenId from the signer address the same way the contract does (uint160(address))
  const tokenId = ethers.BigNumber.from(signer.address);
  console.log("Computed tokenId:", tokenId.toString());

  // Check if token exists (ownerOf) before attempting mint
  let exists = true;
  try {
    const owner = await c.ownerOf(tokenId);
    console.log("ownerOf(tokenId):", owner);
  } catch (err: any) {
    console.log("Token does not exist yet, will attempt to mint.");
    exists = false;
  }

  if (!exists) {
    console.log("Minting…");
    const tx = await c.mint(p);
    const receipt = await tx.wait();
    console.log("Mint transaction mined. status:", receipt.status);
  } else {
    console.log("Skipping mint; token already exists.");
  }

  // Attempt to fetch tokenURI and show full error if it reverts
  try {
    const uri = await c.tokenURI(tokenId);
    console.log("tokenURI:", uri);
  } catch (err: any) {
    console.error("tokenURI call failed:", err);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
