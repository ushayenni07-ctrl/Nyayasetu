import mongoose from "mongoose";

const firDraftSchema = new mongoose.Schema(
  {
    complainantName: { type: String, default: "" },
    location: { type: String, default: "" },
    dateTime: { type: String, default: "" },
    incidentText: { type: String, required: true },
    selectedSections: [
      {
        ipcSection: String,
        bnsSection: String,
        offenceTitle: String,
      },
    ],
    draftText: { type: String, required: true },
    officerId: { type: String, default: "anonymous" },
  },
  { timestamps: true }
);

export default mongoose.model("FirDraft", firDraftSchema);
