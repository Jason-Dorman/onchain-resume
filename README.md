# Onchain Resume NFT (Base)

An ERC-721 “resume” NFT you mint to **your own address** on **Base**.
It’s mostly **non-transferable** (soulbound-ish) by default, with an **opt-in unlock**. Metadata is **fully on-chain** (JSON + SVG), so your resume renders anywhere from the tokenURI alone.

* **Deployed (Base Sepolia):** `0xCE8a0D9Ab9F100750cd77d805f2246794A887fE5`
  Basescan: `https://sepolia.basescan.org/address/0xCE8a0D9Ab9F100750cd77d805f2246794A887fE5`

## Why this is interesting

* **On-chain SVG metadata** – no IPFS; the resume image is generated on demand from contract storage.
* **Non-transferable by default** – demonstrates SBT-style constraints while preserving user freedom via an **unlock** toggle.
* **Clean access control** – the **token owner** (1 per address) can update their profile fields.
* **Deployed on Base** – low fees, L2 aligned with Coinbase ecosystem.

---

## Contract

* `contracts/OnchainResumeNFT.sol` (Solidity `^0.8.24`, OpenZeppelin v5)
* Key functions:

  * `mint(Profile p)` – one token per address (`tokenId = uint160(owner)`).
  * `updateProfile(Profile p)` – owner updates text fields (name, role, links, summary, skills).
  * `toggleTransferLock(bool unlocked)` – opt-in to enable transfers.
  * `tokenURI(uint256 tokenId)` – returns on-chain JSON; `image` is an `data:image/svg+xml;base64,...` card.

## Tech

* Hardhat **v2** + TypeScript
* OpenZeppelin **v5**
* Network: **Base Sepolia** (config also set up for Base mainnet)

---

## Setup

```bash
git clone <this-repo>
cd onchain-resume

npm i
```

Create **.env**:

```env
PRIVATE_KEY=0xYOUR_PRIVATE_KEY              # test wallet
BASE_SEPOLIA_RPC=https://base-sepolia.g.alchemy.com/v2/YOUR_KEY
BASE_MAINNET_RPC=https://mainnet.base.org   # optional
ETHERSCAN_API_KEY=YOUR_ETHERSCAN_V2_KEY     # Basescan uses this
```

---

## Build, Deploy, Verify

```bash
# compile
npx hardhat compile

# deploy to Base Sepolia
npx hardhat run scripts/deploy.ts --network baseSepolia
# => prints: OnchainResumeNFT deployed to: 0x...

# (optional) verify (wait ~30–60s if needed)
npx hardhat verify --network baseSepolia 0xYourDeployedAddress
```

> If verification ever says “unsupported network”, add `customChains` for Base Sepolia in `hardhat.config.cjs` (Basescan API URL).

---

## Interact

### Mint / Update

`tokenId` = your address cast to `uint256`.
Run the provided script (escapes `&` for SVG):

```bash
export CONTRACT_ADDRESS=0xYourDeployedAddress
npx hardhat run scripts/updateProfile.ts --network baseSepolia
```

The script:

* If you don’t have a token yet → **mints** with your profile.
* Else → **updates** your profile.
* Prints the **tokenURI** (Base64 JSON). Inside, the `image` is the SVG data URL—paste in a browser to view.

### Export files (for easy viewing)

```bash
export CONTRACT_ADDRESS=0xYourDeployedAddress
npx hardhat run scripts/exportResume.ts --network baseSepolia
# => writes resume.json and resume.svg (open resume.svg)
```

---

## Viewing on Basescan (Sepolia)

* Contract: `https://sepolia.basescan.org/address/<contractAddress>#code`
* **Read Contract** → `tokenURI(tokenId)`

  * Compute tokenId:

    ```bash
    node -e 'console.log(BigInt("0xYOUR_ADDRESS").toString())'
    ```
  * Decode the returned `data:application/json;base64,...`.

---

## Dev Notes

* **XML escaping:** in SVG text we escape `&` as `&amp;` (and avoid raw `<`/`>`). The helper script already uses escaped strings.
* **One token per address:** resume is tied to your wallet by design; you can transfer **only if** you flip `unlocked=true`.
* **Ownable & Pausable:** owner (deployer) can pause/unpause writes if needed.

---

## Commands (cheat-sheet)

```bash
# compile
npx hardhat compile

# deploy
npx hardhat run scripts/deploy.ts --network baseSepolia

# verify
npx hardhat verify --network baseSepolia 0xYourDeployedAddress

# mint/update (fills your profile)
export CONTRACT_ADDRESS=0xYourDeployedAddress
npx hardhat run scripts/updateProfile.ts --network baseSepolia

# export JSON + SVG to files
npx hardhat run scripts/exportResume.ts --network baseSepolia
```

---

## Security

* Keys live in `.env` (git-ignored). Use a **testnet-only** key for deployments in this repo.
* Contract is simple by design; no external calls inside metadata generation.

---

## License

MIT

---
