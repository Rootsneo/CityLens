import React, { useState, useEffect } from 'react';
import { 
  IoLocationOutline, 
  IoTimeOutline, 
  IoNavigateCircleOutline, 
  IoCloseOutline, 
  IoFlagSharp, 
  IoArrowBackOutline 
} from 'react-icons/io5';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import './index.css';

const Itinerary = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // Extracts individual ID from URL path query string (e.g., ?id=64a7b8...)
  const itineraryId = searchParams.get('id');

  const [selectedPlace, setSelectedPlace] = useState(null);
  const [itineraryData, setItineraryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const getItinerary = async () => {
      if (!itineraryId) {
        setError("No itinerary ID was provided in the route parameters.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const token = Cookies.get('token');

        const response = await fetch(`http://localhost:5000/api/itinerary/${itineraryId}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            // Attach the token so authMiddleware lets the request pass safely
            'Authorization': `Bearer ${token}` 
          }
        });

        const result = await response.json();

        if (response.ok && result.success) {
          setItineraryData(result.data);
        } else {
          throw new Error(result.message || 'Failed to sync itinerary details.');
        }
      } catch (err) {
        setError(err.message || 'An unexpected connection error occurred.');
      } finally {
        setLoading(false);
      }
    };

    getItinerary();
  }, []);

  // Loading indicator screen view
  if (loading) {
    return (
      <div className="itinerary-status-screen">
        <div className="itinerary-loading-spinner"></div>
        <p>Syncing travel routes...</p>
      </div>
    );
  }

  // Error boundary response display card text
  if (error || !itineraryData || !itineraryData.places || itineraryData.places.length === 0) {
    return (
      <div className="itinerary-status-screen">
        <div className="itinerary-error-glow">
          <p>{error || "No itinerary track schema mapped out yet."}</p>
          <button className="error-home-back-btn" onClick={() => navigate('/')}>
            Return Home
          </button>
        </div>
      </div>
    );
  }

  const { title, city, duration, lumiMessage, places } = itineraryData;

  // --- Dynamic SVG Path Engine Calculations ---
  const nodeSpacing = 180; // Matches flex: 0 0 180px in CSS
  const paddingLeft = 90;  // Centers the path line perfectly behind the first button circle
  const topY = 50;         // Y coordinate for top nodes
  const bottomY = 150;     // Y coordinate for bottom nodes

  // Programmatically build the SVG step path string based on dynamic list length
  let svgPathD = `M ${paddingLeft} ${topY}`; 

  for (let i = 0; i < places.length; i++) {
    const currentX = paddingLeft + i * nodeSpacing;
    const currentY = i % 2 === 0 ? topY : bottomY;

    if (i === 0) continue; 

    const prevX = paddingLeft + (i - 1) * nodeSpacing;
    const midX = prevX + (currentX - prevX) / 2;

    svgPathD += ` L ${midX} ${i % 2 !== 0 ? topY : bottomY}`;
    svgPathD += ` L ${midX} ${currentY}`;
    svgPathD += ` L ${currentX} ${currentY}`;
  }

  // Compute dynamic viewport canvas container width so trail never limits bounding overflows
  const totalTrackWidth = paddingLeft * 2 + (places.length - 1) * nodeSpacing;

  const handleNavigation = (lat, lng, name, e) => {
    e.stopPropagation(); 
    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}(${encodeURIComponent(name)})`;
    window.open(mapUrl, '_blank');
  };

  return (
    <div className="itinerary-container">
      
      {/* Header Info Block with Back Arrow Nav Action Link */}
      <div className="itinerary-header">
        <button 
          className="itinerary-back-btn" 
          onClick={() => navigate(-1)} // Navigates back to the gallery view smoothly
          aria-label="Go back"
        >
          <IoArrowBackOutline />
        </button>
        <h3>Itinerary</h3>
      </div>
      
      {/* Header Info Block */}
      <div className="itinerary-header-2">
        <span className="itinerary-tag">{duration}</span>
          <h2 className="itinerary-title-gradient">{title || `${city} Exploration`}</h2>
          <div className="city-meta-pill">
            <IoLocationOutline className="icon" />
            <span>{city}</span>
          </div>
      </div>

      {/* --- Zooba Stepped Path Map Track --- */}
      <div className="zooba-map-section">
        <div className="scroll-header-row">
          <h3>Your Adventure Path</h3>
          <span className="scroll-hint">Swipe right to see your journey →</span>
        </div>

        <div className="zooba-track-viewport">
          <div className="zooba-track-content" style={{ width: `${totalTrackWidth}px` }}>
            
            {/* Dynamic Scalable SVG Background Track Canvas */}
            <svg 
              className="zooba-svg-track" 
              style={{ width: `${totalTrackWidth}px` }}
              xmlns="http://www.w3.org/2000/svg"
            >
              <filter id="shadow" x="-5%" y="-5%" width="110%" height="120%">
                <feDropShadow dx="0" dy="5" stdDeviation="0" floodColor="#1e706c" />
              </filter>
              <path 
                d={svgPathD} 
                fill="none" 
                stroke="#3bcbc5" 
                strokeWidth="12" 
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#shadow)"
              />
            </svg>

            {places.map((place, index) => {
              const positionClass = index % 2 === 0 ? 'node-top' : 'node-bottom';

              return (
                <div key={index} className={`zooba-step-wrapper ${positionClass}`}>
                  
                  {/* Node Button Marker */}
                  <div 
                    className="zooba-milestone-node"
                    onClick={() => setSelectedPlace(place)}
                  >
                    <div className="zooba-node-button">
                      <IoFlagSharp className="node-flag-icon" />
                      <span className="node-number">{index + 1}</span>
                    </div>

                    {/* Meta Text Info Labels */}
                    <div className="zooba-node-label">
                      <h4 className="node-location-name">{place.name}</h4>
                      <div className="node-time-badge">
                        <IoTimeOutline className="time-icon" />
                        <span>{place.estimatedTime || 'Flexible'}</span>
                      </div>
                    </div>
                  </div>

                </div>
              );
            })}

          </div>
        </div>
      </div>

      {/* Lumi Bubble */}
      {lumiMessage && (
        <div className="lumi-message-bubble-glow">
          <div className="lumi-avatar-mini">🐰</div>
          <p className="lumi-text">{lumiMessage}</p>
        </div>
      )}

      {/* --- Detail Overlay Modal Popup --- */}
      {selectedPlace && (
        <div className="modal-overlay" onClick={() => setSelectedPlace(null)}>
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
            
            <button className="modal-close-btn" onClick={() => setSelectedPlace(null)}>
              <IoCloseOutline />
            </button>

            <div className="modal-image-banner">
              <img 
                src={selectedPlace.image || 'https://images.unsplash.com/photo-1595658658481-d53d3f999874'} 
                alt={selectedPlace.name} 
              />
              <div className="modal-image-gradient"></div>
            </div>

            <div className="modal-body">
              <h3 className="modal-place-title">{selectedPlace.name}</h3>
              
              <div className="modal-time-metric">
                <IoTimeOutline className="icon" />
                <span>Estimated Time: {selectedPlace.estimatedTime || 'Flexible'}</span>
              </div>

              <p className="modal-place-desc">{selectedPlace.description}</p>

              <button 
                className="modal-nav-btn"
                onClick={(e) => handleNavigation(selectedPlace.latitude, selectedPlace.longitude, selectedPlace.name, e)}
              >
                <IoNavigateCircleOutline className="btn-icon" />
                <span>Start Navigation</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default Itinerary;