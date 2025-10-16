import { ethers } from "hardhat";

const CONTRACT = process.env.CONTRACT_ADDRESS!;

type Profile = readonly [
  string, // displayName
  string, // ens
  string, // role
  string, // github
  string, // website
  string, // summary
  string, // skills
  boolean // unlocked
];

async function main() {
  if (!CONTRACT) throw new Error("Set CONTRACT_ADDRESS env var to your deployed address");

  const [signer] = await ethers.getSigners();
  const contract = await ethers.getContractAt("OnchainResumeNFT", CONTRACT, signer);

  const p: Profile = [
    "Jason Dorman",
    "rebelvic.eth",
    "DevOps &amp; FinTech Engineer", // escape '&' for SVG/XML
    "github.com/Jason-Dorman",
    "https://www.linkedin.com/in/jasondorman",
    "DevOps lead &amp; Duke MEng FinTech.",
    "Solidity, Hardhat, Base, DeFi, Python, AWS, K8s",
    false
  ];

  // tokenId scheme: address cast to uint256
  const tokenId = BigInt(signer.address);

  // Try updateProfile; if token doesn't exist yet, ownerOf will revert and we mint instead
  let hasToken = true;
  try {
    await contract.ownerOf(tokenId);
  } catch {
    hasToken = false;
  }

  if (!hasToken) {
    console.log("No token yet → minting...");
    const tx = await contract.mint(p);
    await tx.wait();
  } else {
    console.log("Token exists → updating profile...");
    const tx = await contract.updateProfile(p);
    await tx.wait();
  }

  const uri = await contract.tokenURI(tokenId);
  console.log("\nTokenURI:\n", uri);
  console.log("\nTip: decode the Base64 JSON; the `image` field is an SVG data URL you can paste into a browser.");
}

main().catch((e) => { console.error(e); process.exit(1); });
