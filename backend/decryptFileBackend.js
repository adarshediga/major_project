import fs from 'fs';
import CryptoJS from 'crypto-js';
import axios from 'axios';
import express from 'express';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

// Decrypt a file from Pinata
router.post('/decrypt', async (req, res) => {
  try {
    const { cid, aesKey, iv } = req.body;

    if (!cid || !aesKey || !iv) {
      return res.status(400).json({ error: 'cid, aesKey, and iv are required' });
    }

    // Fetch the file from Pinata using your API key/secret
    const url = `https://gateway.pinata.cloud/ipfs/${cid}`; // Or use Pinata API endpoint
    const response = await axios.get(url, {
      responseType: 'arraybuffer',
      headers: {
        pinata_api_key: process.env.PINATA_API_KEY,
        pinata_secret_api_key: process.env.PINATA_SECRET_API_KEY,
      },
    });

    const encryptedData = response.data;

    // Convert to WordArray for CryptoJS
    const wordArray = CryptoJS.lib.WordArray.create(new Uint8Array(encryptedData));

    const decrypted = CryptoJS.AES.decrypt(
      { ciphertext: wordArray },
      CryptoJS.enc.Hex.parse(aesKey),
      { iv: CryptoJS.enc.Hex.parse(iv) }
    );

    const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);
    const outputPath = `decrypted_${cid}.txt`;
    fs.writeFileSync(outputPath, decryptedText);

    res.json({ message: '✅ File decrypted', file: outputPath });
  } catch (err) {
    console.error('Error during decryption:', err.message);
    res.status(500).json({ error: 'Decryption failed', details: err.message });
  }
});

export default router;
