// Updated deployment script with user registration support
// Run: npx hardhat run scripts/deploy-updated.js --network sepolia

const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying updated IoTRegistrationAuthentication contract...");
  console.log("   Network:", hre.network.name);

  const [deployer] = await hre.ethers.getSigners();
  console.log("   Deployer address:", deployer.address);
  console.log(
    "   Account balance:",
    (await hre.ethers.provider.getBalance(deployer.address)).toString()
  );

  // Deploy contract
  const IoTAuth = await hre.ethers.getContractFactory(
    "IoTRegistrationAuthentication"
  );
  const contract = await IoTAuth.deploy();

  await contract.deployed();

  const contractAddress = contract.address;
  console.log("\n✅ Contract deployed successfully!");
  console.log("   Contract address:", contractAddress);
  console.log("   Owner:", deployer.address);

  console.log("\n📝 Contract includes:");
  console.log("   ✓ Gateway registration");
  console.log("   ✓ Device registration & authentication");
  console.log("   ✓ User registration & authentication (NEW)");
  console.log("   ✓ IPFS CID storage");

  console.log("\n⚠️  IMPORTANT: Update your .env file:");
  console.log(`   CONTRACT_ADDRESS=${contractAddress}`);

  console.log("\n🔗 View on Etherscan:");
  console.log(`   https://sepolia.etherscan.io/address/${contractAddress}`);

  // Wait for block confirmations
  console.log("\n⏳ Waiting for block confirmations...");
  await contract.deployTransaction.wait(5);
  console.log("✅ Contract confirmed!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
