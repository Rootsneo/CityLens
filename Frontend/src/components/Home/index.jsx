import React, { useEffect, useRef, useState } from "react";
import Navbar from "../navbar";
import MiniMap from "./MiniMap";
import Cookies from 'js-cookie'
import CityLensSlider from "./Slide";
import ChatPage from "./chat";
import Itinerary from "./Itinerary";
import LandmarkScanCard from './Landmark'
import Mood from './mood'
import "./index.css";

import { FaMicrophone } from "react-icons/fa";
import { IoSend } from "react-icons/io5";

const Home = () => {
  const videoRef = useRef(null);
  const [chat, setChat] = useState({
    sender: "lumi",
    text: "Hello explorer! Turn on the camera and scan something interesting.",
  });
  const [activeTab, setActiveTab] = useState("Home")
  const [userInput, setUserInput] = useState("");
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isMapOpen, setMapOpen] = useState(false)
  const [isListening, setIsListening] = useState(false);
  const [data, setData] = useState({})
  const [isResponse, setResponse] = useState(false)
  const canvasRef = useRef(null)
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [mood, setMood] = useState('rabbit')
  const [location, setLocation] = useState({destLat: 19.2238, destLng: 72.9901})

const recognitionRef = useRef(null);

useEffect(() => {
  speak("Hello explorer! Turn on the camera and scan something interesting.")
},[])

useEffect(() => {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    console.log("Speech Recognition not supported");
    return;
  }
 
  const recognition = new SpeechRecognition();

  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "en-US";

  recognition.onstart = () => {
    setIsListening(true);
  };

  recognition.onend = () => {
    setIsListening(false);
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;

    setUserInput(transcript);

    setChat({
      sender: "user",
      text: transcript,
    });
  };

  recognition.onerror = (event) => {
    console.error(event.error);
    setIsListening(false);
  };

  recognitionRef.current = recognition;
}, []);

useEffect(() => {
  if (isCameraActive) {
    startCamera();
  } else {
    stopCamera();
  }
}, [isCameraActive]);

  useEffect(() => {
    startCamera();

    return () => {
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject
          .getTracks()
          .forEach((track) => track.stop());
      }
    };
  }, []);

const startListening = () => {
  if (recognitionRef.current) {
    recognitionRef.current.start();
  }
};

const speak = async (text) => {
  console.log("speaking", text)
  try {
    const response = await fetch(
      "http://localhost:5000/api/tts",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
        }),
      }
    );

    const audioBlob =
      await response.blob();

    const audioUrl =
      URL.createObjectURL(audioBlob);

    const audio =
      new Audio(audioUrl);

    audio.play();

  } catch (error) {
    console.error(error);
  }
};

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error(err);
      setChat({
        sender: "lumi",
        text: "Camera permission denied. Please allow camera access.",
      });
    }
  };

const renderContent = () => {
  switch (activeTab) {
    case "Home":
      // If camera is active, render nothing here (or camera overlay handles itself)
      if (isCameraActive) return null; 
      
      // Toggle between Map view and the City Slider
      return isMapOpen ? (
        <div className="map">
          <MiniMap destLat={location.destLat} destLng={location.destLng}/>
        </div>
      ) : (
        <CityLensSlider />
      );

    case "Chats":
      return <ChatPage />;

    // Fallback case to safe-guard your UI
    default:
      return (
        <div className="chat-state">
          Select a valid tab to explore.
        </div>
      );
  }
};

const stopCamera = () => {
  if (videoRef.current?.srcObject) {
    const stream = videoRef.current.srcObject;

    stream.getTracks().forEach(track => {
      track.stop();
    });

    videoRef.current.srcObject = null;
  }
};

  const handleScan = async () => {
    if (!videoRef.current) return;
    setIsCameraActive(false)
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    // Match canvas dimensions to the video stream
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw the current video frame onto the canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert the canvas drawing to a base64 Data URL
    const imageDataUrl = canvas.toDataURL("image/jpeg");

    // Send to Cloudinary
    await uploadToCloudinary(imageDataUrl);
  };

  // 2. Upload the base64 image to Cloudinary
  const uploadToCloudinary = async (base64Image) => {
    setLoading(true);
    
    // Replace these with your actual Cloudinary details
    const cloudName = ""; 
    const uploadPreset = ""; 

    const formData = new FormData();
    formData.append("file", base64Image);
    formData.append("upload_preset", uploadPreset);

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();
      
      if (data.secure_url) {
        setImageUrl(data.secure_url);
        setChat({
          sender: "user",
          text: ""
        })
        console.log("Uploaded successfully! Link:", data.secure_url);
      } else {
        console.error("Upload failed:", data);
      }
    } catch (error) {
      console.error("Error uploading to Cloudinary:", error);
    } finally {
      setLoading(false);
    }
  };

const handleVoiceResult = (transcript) => {
  setUserInput(transcript);

  setChat({
    sender: "user",
    text: transcript,
  });
};

const handleSend = async () => {
  setMood('searching')
  speak("Humm, let me see")
  setChat({
    sender: 'lumi',
    text: "Humm, let me see"
  })
  
  if (!userInput.trim()) return;
  const token = Cookies.get('token')

  const prompt = userInput;
  const response = await fetch("http://localhost:5000/api/lumi", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`, // if auth middleware is used
  },
  body: JSON.stringify({
    imageUrl: imageUrl,
    message: prompt,
    latitude: 19.1951,
    longitude: 72.9621,
  }),
});
  
  const data = await response.json()
  if(response.ok){
    setResponse(true)
    console.log(data)
    setMood(data.data.mood)
    setData(data.data)
    if(data.data.latitude){
      setLocation({destLat: data.data.latitude, destLng: data.data.longitude})
    }
    speak(data.data.lumiMessage)
    setChat({
    sender: "lumi",
    text: data.data.lumiMessage,
  });
  }

  setUserInput("");
};

const renderResponse = () => {
  switch (data.type) {
    case "itinerary":
      return isMapOpen ? <MiniMap destLat={location.destLat} destLng={location.destLng}/> : <Itinerary data={data} />
    case 'landmark':
      return isMapOpen ? <MiniMap destLat={location.destLat} destLng={location.destLng}/> : <LandmarkScanCard data={data}/>
    default:
      return renderContent()
  }
}

  return (
    <div className="home-container">
      {/* Camera Feed */}
      {isCameraActive && (
       <video
         ref={videoRef}
         autoPlay
         playsInline
         muted
         className="camera-feed"
       />
      )}
      <canvas ref={canvasRef} style={{ display: "none" }} />

      {/* Dark Overlay */}
      <div className="camera-overlay" />

      {/* Navbar */}
      <Navbar isCameraActive={isCameraActive} setIsCameraActive={setIsCameraActive} isMapOpen={isMapOpen} setMapOpen={setMapOpen} startListening={startListening} isListening={isListening} setActiveTab={setActiveTab}/>

      {/* Center Content */}
<main className="home-content">
  {!isResponse && renderContent()}
  {isResponse && renderResponse()}
</main>

      {/* Footer */}
<footer className="home-footer">
  {isCameraActive && (
    <button
      className="scan-btn"
      onClick={handleScan}
    >
      {loading ? "UPLOADING..." : "SCAN"}
    </button>
  )}

  {activeTab == "Home"&& data.type != "landmark" && <div className="bottom-widget-row">
    {chat.sender === "user"? (
      <>
        <div className="user-avatar" onClick={() => setIsListening(true)}>
          <FaMicrophone />
        </div>
        <img src={imageUrl} className={imageUrl != "" ? "sc-img" : "d-none"}/>
        <div className="message-box user-message">
          <span>{chat.text}</span>
          <button
            className="send-btn"
            onClick={handleSend}
          >
            <IoSend />
          </button>
        </div>
      </>
    ) : (
      <>
        <div className="message-box">
          {chat.text}
        </div>
        <Mood mood={mood || "rabbit"}/>
      </>
    )}
  </div>}
</footer>
    </div>
  );
};

export default Home;
