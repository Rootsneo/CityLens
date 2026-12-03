import React, { useState, useEffect, useRef } from 'react';
import Cookies from 'js-cookie';
import './chat.css';
import { FaPaperPlane } from "react-icons/fa";


const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);

  const BASE_URL = 'http://localhost:5000';

  // Config utility to retrieve and attach JWT tokens dynamically
  const getAuthConfig = () => {
    const token = Cookies.get('token');
    return {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    };
  };

  // 1. Fetch historical message logs on load
useEffect(() => {
  const fetchChatHistory = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${BASE_URL}/api/lumi/chats`,
        getAuthConfig()
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch chats");
      }

      if (data.success) {
        setMessages(data.chats);
      }
    } catch (err) {
      console.error("Error fetching chats:", err);
      setError(err.message);
    } finally {
      setLoading(false);
      setTimeout(scrollToBottom, 50);
    }
  };

  fetchChatHistory();
}, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // 2. Post processing pipeline to communicate with Lumi
const sendMessage = async () => {
  if (!inputText.trim() || isSending) return;

  const userPrompt = inputText.trim();
  setInputText("");
  setIsSending(true);

  // Optimistic user message
  const optimisticUserMsg = {
    _id: `temp-user-${Date.now()}`,
    sender: "user",
    message: userPrompt,
    createdAt: new Date().toISOString(),
  };

  setMessages((prev) => [...prev, optimisticUserMsg]);
  setTimeout(scrollToBottom, 50);

  try {
    const authConfig = getAuthConfig();

    const response = await fetch(`${BASE_URL}/api/lumi`, {
      method: "POST",
      headers: {
        ...authConfig.headers,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: userPrompt,
        imageUrl: null,
        latitude: null,
        longitude: null,
      }),
    });

    const data = await response.json();

    console.log("Lumi Response:", data);

    if (!response.ok) {
      throw new Error(data.message || "Failed to communicate with Lumi");
    }

    if (data.success && data.data) {
      const aiData = data.data;

      const lumiReply = {
        _id: `temp-lumi-${Date.now()}`,
        sender: "lumi",
        message: aiData.lumiMessage,
        messageType: aiData.type || "text",
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, lumiReply]);
    } else {
      throw new Error(data.message || "Invalid response from server");
    }
  } catch (err) {
    console.error("Error sending message to Lumi Route:", err);

    const errorMsg = {
      _id: `err-${Date.now()}`,
      sender: "lumi",
      message: "⚠️ Connection broken. Couldn't reach Lumi.",
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, errorMsg]);
  } finally {
    setIsSending(false);
    setTimeout(scrollToBottom, 50);
  }
};

  return (
    <div className="chat-screen-container">
      {/* Search Accessory Header (from design mock) */}
      

      {/* Main Messages Container */}
      <div className="chat-message-list">
        
        {/* Welcome Section */}
        <div className="chat-page-header">
          <div className="bunny-avatar">🐰</div>
          <h1 className="gradient-title">Hi Explorer! I'm Lumi</h1>
          <p className="welcome-subtitle">
            Your AI travel companion. I'll help you discover stories hidden all around you.
          </p>
        </div>

        {loading ? (
          <div className="chat-state">Loading history...</div>
        ) : error ? (
          <div className="chat-state error-message">Error: {error}</div>
        ) : messages.length === 0 ? (
          <div className="chat-state info-prompt">
            Hello explorer! Turn on the camera and scan something interesting.
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg._id}
              className={`chat-bubble ${msg.sender === 'user' ? 'user' : 'lumi'}`}
            >
              {msg.message || msg.text}
              
              <div className="chat-meta">
                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))
        )}

        {/* Dynamic loading feedback */}
        {isSending && (
          <div className="chat-bubble lumi typing-indicator">
            <span className="dot"></span>
            <span className="dot"></span>
            <span className="dot"></span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Bottom Message Composition Tray */}
      <div className="chat-input-bar">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask Lumi..."
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          disabled={loading}
        />
        <button className="send-button" onClick={sendMessage} disabled={isSending || loading}>
          <FaPaperPlane />
        </button>
      </div>
    </div>
  );
};

export default ChatPage;