// scripts/workflow.js
const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("🚀 Deploying contracts with:", deployer.address);

  // --- Deploy DoctorRegistry ---
  const DoctorRegistry = await hre.ethers.getContractFactory("DoctorRegistry");
  const doctorRegistry = await DoctorRegistry.deploy();
  await doctorRegistry.waitForDeployment();
  console.log("👨‍⚕️ DoctorRegistry deployed at:", await doctorRegistry.getAddress());

  // --- Deploy HospitalRegistry ---
  const HospitalRegistry = await hre.ethers.getContractFactory("HospitalRegistry");
  const hospitalRegistry = await HospitalRegistry.deploy();
  await hospitalRegistry.waitForDeployment();
  console.log("🏥 HospitalRegistry deployed at:", await hospitalRegistry.getAddress());

  // --- Deploy PatientRegistry ---
  const PatientRegistry = await hre.ethers.getContractFactory("PatientRegistry");
  const patientRegistry = await PatientRegistry.deploy(
    await doctorRegistry.getAddress(),
    await hospitalRegistry.getAddress()
  );
  await patientRegistry.waitForDeployment();
  console.log("🧑‍⚕️ PatientRegistry deployed at:", await patientRegistry.getAddress());

  console.log("\n✅ Deployment complete!");
  console.log("DoctorRegistry:", await doctorRegistry.getAddress());
  console.log("HospitalRegistry:", await hospitalRegistry.getAddress());
  console.log("PatientRegistry:", await patientRegistry.getAddress());

  // --- Register Hospital ---
  const hospitalTx = await hospitalRegistry.registerHospital("City Hospital", "Bangalore");
  await hospitalTx.wait();
  console.log("🏥 Hospital registered:", deployer.address);

  // --- Register Doctor ---
  const doctorTx = await doctorRegistry.registerDoctor("Dr. Strange", "Cardiologist");
  await doctorTx.wait();
  console.log("👨‍⚕️ Doctor registered:", deployer.address);

  // --- Register Patient ---
  const patientTx = await patientRegistry.connect(deployer).registerPatient(
    "Adarsh",                       // ✅ Name
    21,                             // ✅ Age
    await hospitalRegistry.getAddress() // ✅ Hospital address
  );
  await patientTx.wait();
  console.log("👤 Patient registered:", deployer.address);

  console.log("\n🎉 Workflow completed successfully!");
}

main().catch((error) => {
  console.error("❌ Workflow failed:", error);
  process.exitCode = 1;
});
