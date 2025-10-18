import fs from 'fs';
import CryptoJS from 'crypto-js';
import axios from 'axios';

// Replace these with values from your upload response
const cid = "QmaqyzPByyT3gY2st7pGgYsMWVN9kLqSV2d4vxKLXYitCb";
const aesKey = "ca39dc2fa1432fed4b296abfacf93e9b16bb927f4522bb4c08ff38ba49b4f03a";
const iv = "84cd73c6c3911f4ad9c18148c04dbf44";

async function decryptFile() {
  try {
    // 1. Fetch encrypted file from IPFS
    const url = `https://gateway.pinata.cloud/ipfs/${cid}`;
    const response = await axios.get(url, { responseType: 'arraybuffer' });
    const encryptedData = new Uint8Array(response.data);

    console.log('Encrypted data length:', encryptedData.length);

    // 2. Convert to WordArray for CryptoJS
    const wordArray = CryptoJS.lib.WordArray.create(encryptedData);

    // 3. Decrypt using AES
    const decrypted = CryptoJS.AES.decrypt(
      { ciphertext: wordArray },
      CryptoJS.enc.Hex.parse(aesKey),
      { iv: CryptoJS.enc.Hex.parse(iv) }
    );

    // 4. Convert decrypted data to UTF-8 string
    const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);

    if (!decryptedText) {
      console.error('Decryption failed: resulting text is empty');
      return;
    }

    // 5. Write decrypted file
    fs.writeFileSync('decrypted_sample.txt', decryptedText);
    console.log('✅ File decrypted as decrypted_sample.txt');
  } catch (err) {
    console.error('Error during decryption:', err);
  }
}

decryptFile();
