// download_ipfs.js
import fs from "fs";
import axios from "axios";

const CID = "QmTaEJtehk4pqzcuoZKa7eoiNwvvx2rpNPmtm5tTCteAUT"; // replace with your IPFS CID
const outputPath = "./downloaded_from_ipfs.txt";

async function downloadFromIPFS() {
  try {
    const gateways = [
      `https://gateway.pinata.cloud/ipfs/${CID}`,
      `https://cloudflare-ipfs.com/ipfs/${CID}`,
      `https://ipfs.io/ipfs/${CID}`
    ];

    let data = null;
    for (const url of gateways) {
      try {
        const res = await axios.get(url);
        data = res.data;
        console.log("✅ Downloaded from:", url);
        break;
      } catch (err) {
        console.warn(`⚠️ Failed to fetch from ${url}:`, err.message);
      }
    }

    if (!data) throw new Error("Failed to download from all gateways");

    fs.writeFileSync(outputPath, data, "utf8");
    console.log("File saved to:", outputPath);
  } catch (err) {
    console.error("❌ Error downloading file:", err.message);
  }
}

downloadFromIPFS();
