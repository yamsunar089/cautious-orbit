const fs = require("fs-extra");

async function main() {
  const artifact = await fs.readJson(
    "./artifacts/contracts/Voting.sol/Voting.json"
  );

  const config = {
    address: "", // will be filled after deploy
    abi: artifact.abi,
  };

  await fs.writeJson(
    "./voting-ui/src/config.json",
    config,
    { spaces: 2 }
  );

  console.log("✅ ABI synced to frontend!");
}

main();