// scripts/registerHospital.js
const hre = require("hardhat");

async function main() {
  console.log("🏥 Registering a hospital...");

  // ⚡ Use correct HospitalRegistry address from deploy.js logs
const hospitalRegistryAddress = "0x5FC8d32690cc91D4c39d9d3abcBD16989F875707"; // ✅ correct one

  // Use ContractFactory + attach to deployed instance
  const HospitalRegistry = await hre.ethers.getContractFactory("HospitalRegistry");
  const contract = HospitalRegistry.attach(hospitalRegistryAddress);

  const [hospitalSigner] = await hre.ethers.getSigners(); // default signer

  const hospitalName = "Apollo";
  const location = "Bangalore";

  const tx = await contract.connect(hospitalSigner).registerHospital(hospitalName, location);
  await tx.wait();

  console.log("✅ Hospital registered:", hospitalSigner.address);
}

main().catch((error) => {
  console.error("❌ Hospital registration failed:", error);
  process.exitCode = 1;
});
