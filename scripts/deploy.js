const hre = require("hardhat");
const fs = require("fs-extra");

async function main() {
  const Voting = await hre.ethers.getContractFactory("Voting");
  const contract = await Voting.deploy();

  await contract.waitForDeployment();

  const address = await contract.getAddress();

  console.log("🚀 Deployed to:", address);

  // Load existing config
  const configPath = "./voting-ui/src/config.json";
  const config = await fs.readJson(configPath);

  // Update address
  config.address = address;

  await fs.writeJson(configPath, config, { spaces: 2 });

  console.log("✅ Address synced to frontend!");
}

main();