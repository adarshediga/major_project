// scripts/registerDoctor.js
const hre = require("hardhat");

async function main() {
  console.log("👨‍⚕️ Registering a doctor...");

  const doctorRegistryAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // deployed DoctorRegistry
  const DoctorRegistry = await hre.ethers.getContractFactory("DoctorRegistry");
  const contract = await DoctorRegistry.attach(doctorRegistryAddress);

  const [doctorSigner] = await hre.ethers.getSigners(); // use first account

  const doctorName = "Dr. Strange";
  const specialization = "Cardiology";

  const tx = await contract
    .connect(doctorSigner)
    .registerDoctor(doctorName, specialization);
  await tx.wait();

  console.log("✅ Doctor registered:", doctorSigner.address);
}

main().catch((error) => {
  console.error("❌ Doctor registration failed:", error);
  process.exitCode = 1;
});
