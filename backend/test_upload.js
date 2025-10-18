import fs from "fs";
import axios from "axios";
import FormData from "form-data";

async function testUpload() {
  const formData = new FormData();
  formData.append("file", fs.createReadStream("backend/test.txt"));
  formData.append("patientAddress", "0x123");

  try {
    const response = await axios.post(
      "http://localhost:5000/api/records/upload",
      formData,
      {
        headers: {
          ...formData.getHeaders(),
        },
      }
    );
    console.log("✅ Upload success:", response.data);
  } catch (error) {
    console.error("❌ Upload failed:", error.message);
    if (error.response) {
      console.error("Server responded with:", error.response.data);
    }
  }
}

testUpload();
