import React, { useState , useEffect } from 'react';
import { MdOutlineEmail } from 'react-icons/md';
import Cookies from 'js-cookie'
import { FiUser } from 'react-icons/fi';
import { useNavigate } from "react-router-dom";
import './index.css';

export default function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    const token = Cookies.get("token");
    if(token){
      navigate("/");
    }
  }, []);

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (name && email) {
      // Direct registration logic goes here
      const response = await fetch("http://localhost:5000/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
        body: JSON.stringify({ fullName: name, email})
    })
    const data = await response.json()
    if(response.ok){
      navigate("/login");
    } 
    if(data.status === 400){
      alert(data.message);
    }
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Branding Header for CityLens */}
        <div className="login-header">
          <div className="brand-mascot-glow">
            <span>🔍</span>
          </div>
          <h2>CityLens</h2>
          <p className="subtitle">Create your account to start scanning</p>
        </div>

        {/* Simplified Direct Sign-Up Form */}
        <form onSubmit={handleSignupSubmit} className="login-form">
          {/* Full Name Input Box */}
          <div className="input-group">
            <span className="input-icon"><FiUser size={20} /></span>
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* Email Address Input Box */}
          <div className="input-group">
            <span className="input-icon"><MdOutlineEmail size={22} /></span>
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="theme-gradient-btn">
            CREATE ACCOUNT
          </button>
        </form>
      </div>
    </div>
  );
}