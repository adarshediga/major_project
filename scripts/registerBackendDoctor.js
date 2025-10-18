// scripts/registerBackendDoctor.js
const { ethers } = require("ethers");
const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("👨‍⚕️ Registering backend wallet as doctor...");

  // Get deployer from Hardhat (to grab private key)
  const [deployer] = await hre.ethers.getSigners();
  console.log("Using deployer:", deployer.address);

  // Local Hardhat node provider
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

  // Use deployer's private key (default Hardhat account #0)
  const wallet = new ethers.Wallet(
    "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80",
    provider
  );

  // Load DoctorRegistry ABI
  const artifactPath = path.join(
    __dirname,
    "../artifacts/contracts/DoctorRegistry.sol/DoctorRegistry.json"
  );
  const DoctorRegistryArtifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

  // 👉 Replace this with your deployed DoctorRegistry contract address
  const doctorRegistryAddress = "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266";

  // Create contract instance (pure ethers.js, not hre.ethers)
  const doctorRegistry = new ethers.Contract(
    doctorRegistryAddress,
    DoctorRegistryArtifact.abi,
    wallet
  );

  // Call registerDoctor
  const tx = await doctorRegistry.registerDoctor("Backend Doctor", "General");
  await tx.wait();

  console.log(`✅ Backend wallet registered as doctor: ${wallet.address}`);
}

main().catch((error) => {
  console.error("❌ Error:", error);
  process.exitCode = 1;
});
