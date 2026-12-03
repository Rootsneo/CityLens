import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      unique: true,
      required: true,
    },

    profileImage: String,

    preferences: {
      interests: String, // History, Food, Nature, Adventure
      language: {
        type: String,
        default: "English",
      },
    },

    visitedPlaces: [
      {
        placeId: String,
        placeName: String,
        visitedAt: Date,
      },
    ],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("User", userSchema);