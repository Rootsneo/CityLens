import mongoose from "mongoose";

const placeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    latitude: {
      type: Number,
      required: true,
    },

    longitude: {
      type: Number,
      required: true,
    },

    estimatedTime: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const itinerarySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    city: {
      type: String,
      required: true,
    },

    duration: {
      type: String,
      required: true,
    },

    lumiMessage: {
      type: String,
      required: true,
    },

    places: {
      type: [placeSchema],
      required: true,
    },

    generatedBy: {
      type: String,
      default: "Lumi",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Itinerary", itinerarySchema);