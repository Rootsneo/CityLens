import mongoose from "mongoose";

const landmarkScanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    placeName: {
      type: String,
      required: true,
    },

    imageUrl: {
      type: String,
      required: true,
    },

    latitude: Number,

    longitude: Number,

    lumiMessage: String,

    isFavourite: {
      type: Boolean,
      default: false,
    },

    category: {
      type: String,
      enum: [
        "monument",
        "restaurant",
        "cafe",
        "museum",
        "beach",
        "temple",
        "other"
      ],
      default: "other"
    },

    scannedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("LandmarkScan", landmarkScanSchema);