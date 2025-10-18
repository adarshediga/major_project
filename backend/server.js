// backend/server.js
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import recordsRouter from "./routes/records.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/records", recordsRouter);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📂 Records route available at http://localhost:${PORT}/api/records`);
});
