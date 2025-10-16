import { ethers } from "hardhat";
import fs from "fs";

async function main() {
  const CONTRACT = process.env.CONTRACT_ADDRESS!;
  const [s] = await ethers.getSigners();
  const c = await ethers.getContractAt("OnchainResumeNFT", CONTRACT, s);
  const tokenId = BigInt(s.address);
  const uri = await c.tokenURI(tokenId);

  const jsonB64 = uri.split(",")[1];
  const json = Buffer.from(jsonB64, "base64").toString("utf8");
  fs.writeFileSync("resume.json", json);

  const image = JSON.parse(json).image as string; // data:image/svg+xml;base64,...
  const svgB64 = image.split(",")[1];
  const svg = Buffer.from(svgB64, "base64").toString("utf8");
  fs.writeFileSync("resume.svg", svg);

  console.log("Wrote resume.json and resume.svg — open resume.svg in your browser.");
}
main().catch((e)=>{ console.error(e); process.exit(1); });
