import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiMenuAlt3 } from 'react-icons/hi';
import { IoClose } from 'react-icons/io5';
import { RiCameraLine, RiCameraFill } from 'react-icons/ri';
import { SlLocationPin } from 'react-icons/sl';
import { FaMicrophone, FaStop } from "react-icons/fa";
import './index.css';
import { 
  IoHomeOutline, 
  IoPersonOutline, 
  IoScanOutline, 
  IoMapOutline, 
  IoChatbubbleEllipsesOutline 
} from 'react-icons/io5';

import GallerySearch from '../TitleSearch';

export default function Navbar({isCameraActive, setIsCameraActive, isMapOpen, setMapOpen, startListening, isListening, setActiveTab}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate(); // Initialize Router Navigator

  const handleNavigation = (typeValue) => {
    setIsMenuOpen(false); // Close the sidebar drawer
    navigate(`/gallerysearch?type=${typeValue}`); // Changes route URL programmatically
  };  

  return (
    <nav className="navbar-wrapper">
      {/* --- Main Top Header (Always Visible) --- */}
      <header className="home-header">
        <button className="icon-btn" onClick={() => setIsMenuOpen(true)}>
          <HiMenuAlt3 size={28} />
        </button>
        <div className="header-right-icons">
          {/* Camera Button with Toggle Logic */}
          <button
    className={`icon-btn ${
      isListening ? "active-toggle" : ""
    }`}
    onClick={startListening}
  >
    {isListening ? (
      <FaStop size={20} />
    ) : (
      <FaMicrophone size={20} />
    )}
  </button>
          <button
            className={`icon-btn ${
            isCameraActive ? "active-toggle" : ""
            }`}
            onClick={() => setIsCameraActive(!isCameraActive)}
          >
          {isCameraActive ? (
            <RiCameraFill size={26} />
            ) : (
            <RiCameraLine size={26} />
          )}
          </button>
          <button className="icon-btn"
            onClick={() => {
                setMapOpen(!isMapOpen)
            }}
          >
            <SlLocationPin size={26} />
          </button>
        </div>
      </header>

      {/* --- Overlay Drawer Navigation Menu --- */}
      {isMenuOpen && (
        <div className="mobile-nav-overlay">
      <header className="home-header">
        <button className="icon-btn" onClick={() => setIsMenuOpen(false)}>
          <IoClose size={28} />
        </button>
        <div className="header-right-icons">
          {/* Camera Button with Toggle Logic */}
          <button
            className={`icon-btn ${
            isCameraActive ? "active-toggle" : ""
            }`}
            onClick={() => setIsCameraActive(!isCameraActive)}
          >
          {isCameraActive ? (
            <RiCameraFill size={26} />
            ) : (
            <RiCameraLine size={26} />
          )}
          </button>
          <button className="icon-btn">
            <SlLocationPin size={26} />
          </button>
        </div>
      </header>
<div className="menu-container">
  <ul className="menu-list">
    <li className="menu-item" onClick={() => { setActiveTab('Home'); setIsMenuOpen(false); }}>
      <div className="menu-icon-wrapper cyan"><IoHomeOutline /></div>
      <a>Home</a>
    </li>
    
    <li className="menu-item" onClick={() => navigate('/profile')}>
      <div className="menu-icon-wrapper pink"><IoPersonOutline /></div>
      <a>Profile</a>
    </li>
    
    <li className="menu-item" onClick={() => handleNavigation('landmark')}>
      <div className="menu-icon-wrapper cyan"><IoScanOutline /></div>
      <a>Scanned Places</a>
    </li>
    
    <li className="menu-item" onClick={() => handleNavigation('itinerary')}>
      <div className="menu-icon-wrapper pink"><IoMapOutline /></div>
      <a>Itinerary</a>
    </li>
    
    <li className="menu-item" onClick={() => { setActiveTab("Chats"); setIsMenuOpen(false); }}>
      <img src='./rabbit.png' alt='Lumi' className='lumi'/>
      <a>Lumi Chat</a>
    </li>
  </ul>
</div>
          
    </div>
    )}
  </nav>
  );
}