import React, { useState, useEffect } from 'react';
import { MdOutlineEmail, MdLockOutline } from 'react-icons/md';
import './index.css';
import { useNavigate } from "react-router-dom";
import Cookies from 'js-cookie'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);

  useEffect(() => {
      const token = Cookies.get("token");
      if(token){
        navigate("/");
      }
    }, []);

  const handleSendOtp = async (e) => {
    event.preventDefault()
    console.log(email)
    // Logic for sending OTP would go here
    const response = await fetch("http://localhost:5000/auth/send-otp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email })
    });
    setIsOtpSent(true);
    console.log("OTP sent to:", email);
  };

  const handleVerifyLogin = async (e) => {
    e.preventDefault();
    if (otp) {
      // Add verification logic here
    const response = await fetch("http://localhost:5000/auth/verify-otp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, otp })
    })
    const data = await response.json()
    if(response.ok){
      const token = data.token
      Cookies.set("token", token, { expires: 20});
      navigate('/')
    }
      console.log("Logging in with:", email, otp);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* App Mascot Placeholder/Branding Header */}
        <div className="login-header">
          <div className="brand-mascot-glow">
            <span>🐰</span>
          </div>
          <h2>Welcome Explorer!</h2>
          <p className="subtitle">
            {isOtpSent ? "Enter the code sent to your email" : "Sign in to get started"}
          </p>
        </div>

        {/* Dynamic Step Forms */}
        {!isOtpSent ? (
          <form onSubmit={handleSendOtp} className="login-form">
            <div className="input-group">
              <span className="input-icon"><MdOutlineEmail size={22} /></span>
              <input
                type="email"
                placeholder="Enter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="theme-gradient-btn">
              SEND OTP
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyLogin} className="login-form">
            <div className="input-group">
              <span className="input-icon"><MdLockOutline size={22} /></span>
              <input
                type="text"
                maxLength="6"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} // Numeric only
                required
              />
            </div>
            <button type="submit" className="theme-gradient-btn">
              VERIFY & LOGIN
            </button>
            <button 
              type="button" 
              className="resend-link-btn" 
              onClick={() => setIsOtpSent(false)}
            >
              Change Email
            </button>
          </form>
        )}
      </div>
    </div>
  );
}