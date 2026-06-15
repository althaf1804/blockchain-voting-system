const { ethers, network } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("\n🚀 Deploying Voting Contract...\n");
  const [deployer] = await ethers.getSigners();
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`📋 Deployer : ${deployer.address}`);
  console.log(`💰 Balance  : ${ethers.formatEther(balance)} ETH\n`);

  const Voting = await ethers.getContractFactory("Voting");
  const voting = await Voting.deploy();
  await voting.waitForDeployment();
  const contractAddress = await voting.getAddress();
  console.log(`✅ Contract deployed: ${contractAddress}\n`);

  // Seed demo data
  console.log("🌱 Seeding demo data...");
  const now = Math.floor(Date.now() / 1000);
  await (await voting.createElection(
    "General Presidential Election 2024",
    "Vote for the next President. Your vote is immutable on the blockchain.",
    now - 3600,
    now + 86400 * 7
  )).wait();
  await (await voting.addCandidate(1, "Alice Johnson", "Democratic Party", "https://i.pravatar.cc/150?img=1")).wait();
  await (await voting.addCandidate(1, "Bob Williams", "Republican Party", "https://i.pravatar.cc/150?img=2")).wait();
  await (await voting.addCandidate(1, "Carol Smith", "Independent", "https://i.pravatar.cc/150?img=3")).wait();
  console.log("  ✓ Election 1 + 3 candidates");

  await (await voting.createElection(
    "City Mayor Election 2024",
    "Choose your city's next mayor.",
    now + 86400,
    now + 86400 * 14
  )).wait();
  await (await voting.addCandidate(2, "David Lee", "Progressive Party", "https://i.pravatar.cc/150?img=4")).wait();
  await (await voting.addCandidate(2, "Emma Davis", "Conservative Party", "https://i.pravatar.cc/150?img=5")).wait();
  console.log("  ✓ Election 2 + 2 candidates");

  // Save ABI + address for frontend
  const artifactPath = path.join(__dirname, "../artifacts/contracts/Voting.sol/Voting.json");
  const frontendUtils = path.join(__dirname, "../frontend/src/utils");
  fs.mkdirSync(frontendUtils, { recursive: true });

  if (fs.existsSync(artifactPath)) {
    const { abi } = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    fs.writeFileSync(path.join(frontendUtils, "VotingABI.json"), JSON.stringify(abi, null, 2));
    console.log("\n  ✓ ABI → frontend/src/utils/VotingABI.json");
  }

  const chainId = (await ethers.provider.getNetwork()).chainId;
  fs.writeFileSync(
    path.join(frontendUtils, "contractConfig.js"),
    `// Auto-generated\nexport const CONTRACT_ADDRESS = "${contractAddress}";\nexport const CHAIN_ID = ${chainId};\n`
  );
  console.log("  ✓ Config → frontend/src/utils/contractConfig.js");

  console.log(`\n🎉 Done!\n  Address : ${contractAddress}\n  Network : ${network.name}\n`);
}

main().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
