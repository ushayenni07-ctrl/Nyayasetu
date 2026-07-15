import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import sectionRoutes from "./routes/sectionRoutes.js";
import firRoutes from "./routes/firRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();



const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "nyayasetu-server" });
});

app.use("/api/sections", sectionRoutes);
app.use("/api/fir", firRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);



app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`[server] NyayaSetu API running on http://localhost:${PORT}`);
  });
});
