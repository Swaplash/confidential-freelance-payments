// Deploys FreelanceEscrow against an already-deployed EncryptedERC token address.
// Deploy the EncryptedERC (Standalone) contract first following
// https://build.avax.network/academy/encrypted-erc/05-eerc-contracts-flow/01-step-by-step
// then paste its address into .env as EERC_TOKEN_ADDRESS before running this script.

const hre = require("hardhat");

async function main() {
  const eercTokenAddress = process.env.EERC_TOKEN_ADDRESS;
  if (!eercTokenAddress) {
    throw new Error("Set EERC_TOKEN_ADDRESS in .env before deploying (see scripts/deploy.js header)");
  }

  const Escrow = await hre.ethers.getContractFactory("FreelanceEscrow");
  const escrow = await Escrow.deploy(eercTokenAddress);
  await escrow.waitForDeployment();

  console.log("FreelanceEscrow deployed to:", await escrow.getAddress());
  console.log("Using eERC token at:", eercTokenAddress);
  console.log("Verify with: npx hardhat verify --network fuji", await escrow.getAddress(), eercTokenAddress);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
