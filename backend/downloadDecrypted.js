import axios from "axios";
import fs from "fs";

const BACKEND_URL = "http://localhost:5000/api/records/download";

const payload = {
  localPath: "C:\\Users\\uppal\\Downloads\\Blockchain-based-healthcare-data-system-with-disease-prediction-main\\health-dapp\\backend\\uploads\\20cad905a7b93534b722aec3562f098c",
  aesKey: "4ef60c2f1ef5434545b7c83d05ff5a54b4ddd9ba355e3abb0753fa08a2156951",
  iv: "8ddf7470a53536c2b10889d873c16cc0",
  filename: "decrypted.txt"
};

async function main() {
  try {
    console.log("📡 Sending request to backend...");
    const response = await axios.post(BACKEND_URL, payload, {
      responseType: "arraybuffer"
    });

    if (response.status !== 200) {
      throw new Error(`Unexpected status code: ${response.status}`);
    }

    fs.writeFileSync(payload.filename, response.data);
    console.log("✅ Decrypted file saved as:", payload.filename);
  } catch (error) {
    console.error("❌ Error downloading or decrypting:");
    if (error.response) {
      console.error("Server responded with:", error.response.status, error.response.data.toString());
    } else if (error.request) {
      console.error("No response received. Is the backend running?");
    } else {
      console.error("Error message:", error.message);
    }
  }
}

main();
