// quick_ipfs.js
import fs from "fs";
import axios from "axios";
import FormData from "form-data";
import dotenv from "dotenv";

dotenv.config();

const PINATA_API_KEY = process.env.PINATA_API_KEY;
const PINATA_SECRET_API_KEY = process.env.PINATA_SECRET_API_KEY;

// Get file path from command line
const filePath = process.argv[2];
if (!filePath) {
  console.error("❌ Please provide a file path as an argument");
  process.exit(1);
}

async function uploadToIPFS(filePath) {
  try {
    const formData = new FormData();
    formData.append("file", fs.createReadStream(filePath));

    const response = await axios.post(
      "https://api.pinata.cloud/pinning/pinFileToIPFS",
      formData,
      {
        maxBodyLength: Infinity,
        headers: {
          pinata_api_key: PINATA_API_KEY,
          pinata_secret_api_key: PINATA_SECRET_API_KEY,
          ...formData.getHeaders(),
        },
      }
    );

    console.log("✅ Uploaded to IPFS:", response.data.IpfsHash);
  } catch (error) {
    console.error("❌ Error uploading to IPFS:", error.message);
  }
}

uploadToIPFS(filePath);
