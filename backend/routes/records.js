// backend/routes/records.js
import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import axios from "axios";
import FormData from "form-data";

const router = express.Router();
const upload = multer({ dest: "backend/uploads/" });

// ---------------------------
// Encrypt file using AES-256-CBC
// ---------------------------
function encryptFile(filePath) {
  const key = crypto.randomBytes(32); // 256-bit
  const iv = crypto.randomBytes(16); // 128-bit

  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
  const input = fs.createReadStream(filePath);
  const encryptedFileName = `${Date.now()}_enc.txt`;
  const encryptedPath = path.join("backend/uploads", encryptedFileName);
  const output = fs.createWriteStream(encryptedPath);

  input.pipe(cipher).pipe(output);

  return new Promise((resolve, reject) => {
    output.on("finish", () => {
      resolve({
        encryptedFileName,
        encryptedPath,
        key: key.toString("base64"),
        iv: iv.toString("base64")
      });
    });
    output.on("error", reject);
  });
}

// ---------------------------
// Decrypt file using AES-256-CBC
// ---------------------------
function decryptFile(encryptedPath, keyBase64, ivBase64, outputFile) {
  const key = Buffer.from(keyBase64, "base64");
  const iv = Buffer.from(ivBase64, "base64");

  const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
  const input = fs.createReadStream(encryptedPath);
  const output = fs.createWriteStream(outputFile);

  input.pipe(decipher).pipe(output);

  return new Promise((resolve, reject) => {
    output.on("finish", resolve);
    output.on("error", reject);
  });
}

// ---------------------------
// Upload route
// ---------------------------
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) throw new Error("No file uploaded");

    const { path: filePath } = req.file;
    const { patientAddress } = req.body;

    console.log(`Encrypting file for patient: ${patientAddress}`);
    const { encryptedFileName, encryptedPath, key, iv } = await encryptFile(filePath);

    // Upload encrypted file to Pinata
    const formData = new FormData();
    formData.append("file", fs.createReadStream(encryptedPath));

    const pinataResponse = await axios.post(
      "https://api.pinata.cloud/pinning/pinFileToIPFS",
      formData,
      {
        maxBodyLength: Infinity,
        headers: {
          "Content-Type": `multipart/form-data; boundary=${formData._boundary}`,
          pinata_api_key: process.env.PINATA_API_KEY,
          pinata_secret_api_key: process.env.PINATA_SECRET_API_KEY
        }
      }
    );

    // Cleanup temp files
    fs.unlinkSync(filePath);
    fs.unlinkSync(encryptedPath);

    res.json({
      success: true,
      cid: pinataResponse.data.IpfsHash,
      aesKey: key,
      iv: iv,
      message: "File encrypted and uploaded to IPFS"
    });
  } catch (error) {
    console.error("Upload error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// ---------------------------
// Download route
// ---------------------------
router.post("/download", async (req, res) => {
  try {
    const { cid, aesKey, iv, filename } = req.body;
    if (!cid || !aesKey || !iv || !filename) {
      return res.status(400).json({ error: "Missing parameters" });
    }

    // Download encrypted file from Pinata
    const url = `https://gateway.pinata.cloud/ipfs/${cid}`;
    const encryptedPath = path.join("backend/uploads", `${Date.now()}_download.enc`);

    const response = await axios.get(url, { responseType: "stream" });
    const writer = fs.createWriteStream(encryptedPath);
    response.data.pipe(writer);

    writer.on("finish", async () => {
      const outputPath = path.join("backend", filename);
      await decryptFile(encryptedPath, aesKey, iv, outputPath);

      fs.unlinkSync(encryptedPath); // remove encrypted temp file

      console.log("Decrypted file saved to:", outputPath);
      res.download(outputPath);
    });

    writer.on("error", (err) => {
      console.error("Download error:", err.message);
      res.status(500).json({ error: err.message });
    });
  } catch (error) {
    console.error("Download route error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
