const hre = require("hardhat");

async function main() {
  console.log("👤 Registering a new patient...");

  const patientRegistryAddress = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"; // PatientRegistry deployed address
  const PatientRegistry = await hre.ethers.getContractFactory("PatientRegistry");
  const contract = await PatientRegistry.attach(patientRegistryAddress);

  const [hospitalSigner, patientSigner] = await hre.ethers.getSigners(); 
  // Use 1st account as hospital, 2nd as patient

  const patientAddress = patientSigner.address;  
  const name = "Adarsh";
  const age = 21;

  // Call registerPatient from hospital account
  const tx = await contract
    .connect(hospitalSigner)
    .registerPatient(patientAddress, name, age, hospitalSigner.address); // hospitalSigner is caller

  await tx.wait();
  console.log("✅ Patient registered:", patientAddress);
}

main().catch((error) => {
  console.error("❌ Registration failed:", error);
  process.exitCode = 1;
});
