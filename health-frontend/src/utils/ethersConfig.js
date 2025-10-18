// src/utils/ethersConfig.js
import { ethers } from "ethers";

// PatientRegistry contract address (from your deploy.js)
const patientRegistryAddress = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";

// ABI for PatientRegistry (replace with full ABI if needed)
const patientRegistryABI = [
  {
    inputs: [
      { internalType: "string", name: "_name", type: "string" },
      { internalType: "uint256", name: "_age", type: "uint256" }
    ],
    name: "registerPatient",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  }
];

// Connect to MetaMask
const getProvider = () => {
  if (typeof window !== "undefined" && window.ethereum) {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    return provider;
  } else {
    // fallback to local Hardhat node
    const provider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:8545");
    return provider;
  }
};

// Get contract instance
const getPatientRegistry = (signerOrProvider) => {
  return new ethers.Contract(patientRegistryAddress, patientRegistryABI, signerOrProvider);
};

export { getProvider, getPatientRegistry };
