import mongoose from "mongoose";

const searchHistorySchema = new mongoose.Schema(
  {
    queryText: { type: String, required: true },
    inputMode: { type: String, enum: ["voice", "text"], default: "text" },
    resultSections: [{ ipcSection: String, bnsSection: String }],
    officerId: { type: String, default: "anonymous" },
  },
  { timestamps: true }
);

export default mongoose.model("SearchHistory", searchHistorySchema);
