require("@nomiclabs/hardhat-ethers");
require("@nomicfoundation/hardhat-chai-matchers");
require("@nomicfoundation/hardhat-network-helpers");
require("@nomicfoundation/hardhat-verify");

require('dotenv').config();

const config = {

  solidity: {
    version: "0.8.24",
    settings: { optimizer: { enabled: true, runs: 200 }, viaIR: true },
  },

  networks: {
    hardhat: {},
    baseSepolia: {
      url: process.env.BASE_SEPOLIA_RPC,
      accounts: [process.env.PRIVATE_KEY].filter(Boolean),
      chainId: 84532,
    },
    base: {
      url: process.env.BASE_MAINNET_RPC,
      accounts: [process.env.PRIVATE_KEY].filter(Boolean),
      chainId: 8453,
    },
    // sepolia: {
    //   url: configVariable("SEPOLIA_RPC_URL"),
    //   accounts: [configVariable("SEPOLIA_PRIVATE_KEY")],
    //   chainId: 11155111,
    // },
  },

  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY,
    customChains: [
      {
        network: "baseSepolia",
        chainId: 84532,
        urls: {
          apiURL: process.env.BASE_SEPOLIA_API_URL || "https://api.basescan.org/api",
          browserURL: process.env.BASE_SEPOLIA_BROWSER_URL || "https://basescan.org"
        }
      },
      {
        network: "base",
        chainId: 8453,
        urls: {
          apiURL: process.env.BASE_MAINNET_API_URL || "https://api.basescan.org/api",
          browserURL: process.env.BASE_MAINNET_BROWSER_URL || "https://basescan.org"
        }
      }
    ]
  },
};

module.exports = config;
