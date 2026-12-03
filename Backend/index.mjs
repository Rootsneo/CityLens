import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import jwt from "jsonwebtoken";
import axios from "axios";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";

import Itinerary from "./Modals/Itinerary.mjs";
import LandmarkScan from './Modals/landmark.mjs'
import User from "./Modals/user.mjs";
import LumiMessage from './Modals/LumiMessages.mjs'
import OTP from './Modals/otp.mjs'



dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

/* =========================
   MongoDB Connection
========================= */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

const elevenlabs = new ElevenLabsClient({
  apiKey: process.env.ELEVENLABS_API_KEY,
});

const authMiddleware = (req, res, next) => {
  try {
    // Get token from headers
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Access denied. No token provided.",
      });
    }

    const token = authHeader.split(" ")[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user data to request
    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
      error: error.message,
    });
  }
};

/* =========================
   Email Transport
========================= */
const transporter = nodemailer.createTransport({
  service: "gmail",

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// =========================
// SIGNUP API
// =========================
app.post("/auth/signup", async (req, res) => {
  try {
    const {
      fullName,
      email,
    } = req.body;

    // Validation
    if (
      !fullName ||
      !email
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Check existing user
    const existingUser = await User.findOne({
      email,
    });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists try a different email",
      });
    }

    // Create user
    const user = await User.create({
      fullName,
      email,
    });

    res.status(201).json({
      message: "Signup successful",
      user,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});

/* =========================
   Send OTP Route
========================= */
app.post("/auth/send-otp", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    // Generate 6 digit OTP
    const otp = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    // Delete old OTPs
    await OTP.deleteMany({ email });

    // Save OTP
    await OTP.create({
      email,
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    // Send Email
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Your OTP Code",
      html: `
        <h2>Your OTP Code</h2>
        <h1>${otp}</h1>
        <p>This OTP will expire in 5 minutes.</p>
      `,
    });

    res.status(200).json({
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});

/* =========================
   Verify OTP Route
========================= */
app.post("/auth/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    // Validation
    if (!email || !otp) {
      return res.status(400).json({
        message: "Email and OTP are required",
      });
    }

    // Find OTP
    const existingOTP = await OTP.findOne({ email });

    if (!existingOTP) {
      return res.status(400).json({
        message: "OTP not found",
      });
    }

    // Check expiry
    if (existingOTP.expiresAt < Date.now()) {
      return res.status(400).json({
        message: "OTP expired",
      });
    }

    // Check OTP
    if (existingOTP.otp !== otp) {
      return res.status(400).json({
        message: "Invalid OTP",
      });
    }

    // Find user
    const user = await User.findOne({ email });

    // User must exist
    if (!user) {
      return res.status(404).json({
        message: "User not found. Please signup first.",
      });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        userId: user._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    // Delete OTP after successful verification
    await OTP.deleteMany({ email });

    res.status(200).json({
      message: "Login successful",
      token,
      user,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});

app.post("/api/lumi", authMiddleware, async (req, res) => {
  try {
    const {
      imageUrl,
      message,
      latitude,
      longitude,
    } = req.body;
    const {userId} = req.user

    // Save user message
    if (message) {
      await LumiMessage.create({
        userId,
        sender: "user",
        message,
        messageType: imageUrl ? "landmark" : "text",
      });
    }

    // Call AI Server
    const aiResponse = await axios.post(
      "http://127.0.0.1:8000/chat",
      {
        userId,
        message,
        imageUrl,
        latitude,
        longitude,
      }
    );

    let data = aiResponse.data;
    data = {...data, imageUrl: imageUrl}

    let savedDocument = null;

    // Save Lumi response
    await LumiMessage.create({
      userId,
      sender: "lumi",
      message: data.lumiMessage,
      messageType:
        data.type === "landmark"
          ? "landmark"
          : "text",
    });

    // Save itinerary
    if (data.type === "itinerary") {
      savedDocument = await Itinerary.create({
        userId,
        title: data.title,
        city: data.city,
        duration: data.duration,
        lumiMessage: data.lumiMessage,
        places: data.places,
        generatedBy: "Lumi",
      });
    }

    // Save landmark scan
    else if (data.type === "landmark") {
      savedDocument = await LandmarkScan.create({
        userId,
        placeName: data.placeName,
        imageUrl,
        latitude: data.latitude,
        longitude: data.longitude,
        lumiMessage: data.lumiMessage,
        category: data.category,
      });
    }

    return res.status(200).json({
      success: true,
      data,
      savedDocument,
    });

  } catch (error) {
    console.error("Lumi API Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to communicate with Lumi",
      error: error.message,
    });
  }
});

app.post("/api/tts", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        message: "Text is required",
      });
    }

    const audio =
      await elevenlabs.textToSpeech.convert(
        process.env.LUMI_VOICE_ID,
        {
          text,
          modelId: "eleven_multilingual_v2",
        }
      );

    // Convert ReadableStream -> Buffer
    const arrayBuffer =
      await new Response(audio).arrayBuffer();

    const buffer =
      Buffer.from(arrayBuffer);

    res.setHeader(
      "Content-Type",
      "audio/mpeg"
    );

    res.setHeader(
      "Content-Length",
      buffer.length
    );

    return res.send(buffer);

  } catch (error) {
    console.error("TTS Error:", error);

    return res.status(500).json({
      success: false,
      message: "TTS Failed",
      error: error.message,
    });
  }
});

app.get("/api/lumi/chats", authMiddleware, async (req, res) => {
  try {
    const {userId} = req.user;

    const chats = await LumiMessage.find({
      userId,
    }).sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: chats.length,
      chats,
    });
  } catch (error) {
    console.error("Get Chats Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch chats",
    });
  }
});

app.get("/api/gallery", authMiddleware, async (req, res) => {
  try {
    const { type } = req.query;
    const { userId } = req.user;

    if (!type) {
      return res.status(400).json({
        success: false,
        message: "type query parameter is required",
      });
    }

    if (type === "itinerary") {
      const itineraries = await Itinerary.find(
        { userId }, // Filter by logged-in user
        {
          title: 1,
          city: 1,
          duration: 1,
        }
      ).sort({ createdAt: -1 });

      return res.json({
        success: true,
        type: "itinerary",
        data: itineraries,
      });
    }

    if (type === "landmark") {
      const landmarks = await LandmarkScan.find(
        { userId }, // Filter by logged-in user
        {
          placeName: 1,
          imageUrl: 1,
        }
      ).sort({ createdAt: -1 });

      return res.json({
        success: true,
        type: "landmark",
        data: landmarks,
      });
    }

    return res.status(400).json({
      success: false,
      message: "Invalid type. Use itinerary or landmark",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
});

app.get("/api/itinerary/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;

    const itinerary = await Itinerary.findOne({
      _id: id,
      userId,
    });

    if (!itinerary) {
      return res.status(404).json({
        success: false,
        message: "Itinerary not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: itinerary,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
});

app.get("/api/landmark/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;

    const landmark = await LandmarkScan.findOne({
      _id: id,
      userId,
    });

    if (!landmark) {
      return res.status(404).json({
        success: false,
        message: "Landmark not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: landmark,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
});

app.get("/api/user/profile", authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user;

    const user = await User.findById(userId).select("-__v");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const totalItineraries = await Itinerary.countDocuments({
      userId,
    });

    const totalLandmarkScans = await LandmarkScan.countDocuments({
      userId,
    });

    return res.status(200).json({
      success: true,
      data: {
        ...user.toObject(),
        totalItineraries,
        totalLandmarkScans,
      },
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
});

app.put("/api/user/profile", authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user;

    const {
      fullName,
      profileImage,
      interests,
    } = req.body;

    const updateData = {};

    if (fullName !== undefined) {
      updateData.fullName = fullName;
    }

    if (profileImage !== undefined) {
      updateData.profileImage = profileImage;
    }

    if (interests !== undefined) {
      updateData["preferences.interests"] = interests;
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    ).select("-__v");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});