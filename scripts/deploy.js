const fs = require("fs");
const hre = require("hardhat");

async function main() {
  const Voting = await hre.ethers.getContractFactory("Voting");
  const voting = await Voting.deploy();
  await voting.waitForDeployment();
  const address = await voting.getAddress();

  // Create a demo election: starts now, runs for 1 day
  const now = Math.floor(Date.now() / 1000);
  const tx = await voting.createElection(
    "Class Representative Election",
    ["Alice", "Bob", "Charlie"],
    now - 60,
    now + 86400
  );
  await tx.wait();

  fs.writeFileSync("backend/contract.json", JSON.stringify({ address, electionId: 1 }, null, 2));
  console.log("Voting deployed to:", address, "(demo election #1 created)");
}

main().catch((e) => { console.error(e); process.exit(1); });
