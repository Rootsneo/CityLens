import mongoose from "mongoose";

const lumiMessageSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    sender: {
      type: String,
      enum: ["user", "lumi"],
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    messageType: {
      type: String,
      enum: ["text", "voice", "landmark"],
      default: "text",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "LumiMessage",
  lumiMessageSchema
);