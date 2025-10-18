// backend/services/pinata.js
import axios from "axios";
import fs from "fs";
import FormData from "form-data";
import dotenv from "dotenv";
dotenv.config();

export async function uploadToPinata(filePath) {
  const url = "https://api.pinata.cloud/pinning/pinFileToIPFS";
  const data = new FormData();
  data.append("file", fs.createReadStream(filePath));

  const headers = {
    ...data.getHeaders(),
  };

  // prefer JWT if provided (less likely to be rate-limited than key/secret)
  if (process.env.PINATA_JWT && process.env.PINATA_JWT.trim().length > 0) {
    headers.Authorization = `Bearer ${process.env.PINATA_JWT.trim()}`;
  } else {
    headers.pinata_api_key = process.env.PINATA_API_KEY;
    headers.pinata_secret_api_key = process.env.PINATA_SECRET_API_KEY;
  }

  try {
    const response = await axios.post(url, data, {
      maxBodyLength: Infinity,
      headers,
    });
    console.log("Uploaded to Pinata:", response.data.IpfsHash);
    return response.data.IpfsHash;
  } catch (err) {
    console.error("Pinata upload error:", err.response?.data || err.message);
    throw err;
  }
}
