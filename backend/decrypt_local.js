import fs from "fs";
import path from "path";
import CryptoJS from "crypto-js";
import { fileURLToPath } from "url";

// Get __dirname equivalent in ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function decryptLocalFile(localPath, aesKey, iv, outputFile) {
  const encryptedBase64 = fs.readFileSync(localPath, "utf8");
  const key = CryptoJS.enc.Base64.parse(aesKey);
  const ivWord = CryptoJS.enc.Base64.parse(iv);
  const decrypted = CryptoJS.AES.decrypt(encryptedBase64, key, { iv: ivWord });
  const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);
  fs.writeFileSync(outputFile, decryptedText, "utf8");
  console.log("✅ Decrypted file saved to:", outputFile);
}

// Example usage
const localPath = path.join(__dirname, "uploads", "25a97be481fb05df36b11884bacd4170.enc");
const aesKey = "QHrEu3SaFnH32HtEqNkuZvWgBIQbbwNpQSbqCoM8WR8=";
const iv = "+Xk0suwJpSUKFVaTieS5qQ==";
const outputFile = path.join(__dirname, "decrypted_output.txt");

decryptLocalFile(localPath, aesKey, iv, outputFile);
