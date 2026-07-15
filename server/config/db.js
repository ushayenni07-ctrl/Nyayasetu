import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.warn(
      "[db] MONGO_URI not set. Server will run, but FIR/search-history saving will fail until you add it to server/.env"
    );
    return;
  }

  try {
    await mongoose.connect(uri);
    console.log("[db] MongoDB connected");
  } catch (err) {
    console.error("[db] MongoDB connection failed:", err.message);
    console.error(
      "[db] The API will still start so you can test the legal-search and Gemini routes, but nothing will persist."
    );
  }
}
