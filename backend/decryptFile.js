// backend/decryptFile.js
import fs from "fs";
import path from "path";
import axios from "axios";
import CryptoJS from "crypto-js";
import dotenv from "dotenv";
dotenv.config();

const args = process.argv.slice(2);
if (args.length < 3) {
  console.error("Usage: node decryptFile.js <localPathOrCID> <aesKey> <iv> [outputFile]");
  process.exit(1);
}

const [filePathOrCID, AES_KEY, IV, OUTPUT_FILE = "decrypted_sample.txt"] = args;

// --- Download from IPFS if file doesn't exist locally ---
async function getEncryptedFile(pathOrCID) {
  if (fs.existsSync(pathOrCID)) {
    console.log(`📂 Reading local encrypted file: ${pathOrCID}`);
    return fs.readFileSync(pathOrCID, "utf8"); // read as UTF8 string
  }

  console.log(`📂 Encrypted file not found locally. Downloading via CID: ${pathOrCID}`);
  const localSavePath = path.join(process.cwd(), `${pathOrCID}.txt`);
  const gateways = [
    `https://gateway.pinata.cloud/ipfs/${pathOrCID}`,
    `https://cloudflare-ipfs.com/ipfs/${pathOrCID}`,
    `https://ipfs.io/ipfs/${pathOrCID}`,
  ];

  for (const url of gateways) {
    try {
      console.log(`🔐 Trying gateway: ${url}`);
      const response = await axios.get(url);
      fs.writeFileSync(localSavePath, response.data, "utf8");
      console.log(`✅ Encrypted file downloaded and saved locally as ${localSavePath}`);
      return response.data;
    } catch (err) {
      console.warn(`⚠️ Error from ${url}: ${err.message}`);
    }
  }

  throw new Error("Failed to fetch file from all IPFS gateways");
}

// --- Decrypt using CryptoJS ---
function decryptBase64(encryptedBase64, aesHexKey, ivHex) {
  const key = CryptoJS.enc.Hex.parse(aesHexKey);
  const iv = CryptoJS.enc.Hex.parse(ivHex);

  const decrypted = CryptoJS.AES.decrypt(encryptedBase64, key, { iv });
  const plaintext = decrypted.toString(CryptoJS.enc.Utf8);

  if (!plaintext) throw new Error("Decryption produced empty result. Check AES key/IV!");
  return plaintext;
}

// --- Main ---
(async () => {
  try {
    const encryptedBase64 = await getEncryptedFile(filePathOrCID);
    const plaintext = decryptBase64(encryptedBase64, AES_KEY, IV);
    fs.writeFileSync(OUTPUT_FILE, plaintext, "utf8");
    console.log(`🔓 File decrypted successfully as "${OUTPUT_FILE}"`);
  } catch (err) {
    console.error("❌ Error during decryption:", err.message || err);
  }
})();
