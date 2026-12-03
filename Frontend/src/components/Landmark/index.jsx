import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  IoArrowBackOutline, 
  IoCalendarOutline, 
  IoLocationOutline, 
  IoCompassOutline,
  IoBookmarkOutline,
  IoCafeOutline,
  IoRestaurantOutline,
  IoGiftOutline,
  IoImagesOutline,
  IoAlertCircleOutline,
  IoHeart,
  IoHeartOutline
} from 'react-icons/io5';
import Cookies from 'js-cookie';
import './index.css';

const LandmarkDetails = () => {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id'); // Gets the unique landmark scan id from request router parameters
  const navigate = useNavigate();

  // Lifecycle State Management
  const [landmark, setLandmark] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favourite, setFavourite] = useState(false);

  useEffect(() => {
    const fetchLandmarkDetails = async () => {
      if (!id) return;

      try {
        setLoading(true);
        setError(null);
        const token = Cookies.get('token');

        const response = await fetch(`http://localhost:5000/api/landmark/${id}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });

        const result = await response.json();

        if (response.ok && result.success) {
          console.log(result)
          setLoading(false)
          setLandmark(result.data);
          setFavourite(result.data.isFavourite || false);
        } else {
          throw new Error(result.message || 'Failed to recover scanned matrix nodes.');
        }
      } catch (err) {
        setError(err.message || 'Network anomaly detected.');
      } finally {
        setLoading(false);
      }
    };

    fetchLandmarkDetails();
  }, []);

  const handleFavouriteToggle = async (e) => {
    e.stopPropagation();
    const targetState = !favourite;
    setFavourite(targetState);

    // Optional: Add backend sync here if you have a favorite toggle route setup
    // try { ... fetch('/api/landmark/favourite', {method: 'POST'}) ... } catch() {}
  };

  const openGoogleMaps = () => {
    if (landmark?.latitude && landmark?.longitude) {
      const mapUrl = `https://www.google.com/maps/search/?api=1&query=${landmark.latitude},${landmark.longitude}`;
      window.open(mapUrl, '_blank');
    }
  };

  // Helper dynamic interface categorizer icon switcher
  const getCategoryIcon = (cat) => {
    switch (cat?.toLowerCase()) {
      case 'monument': return <IoCompassOutline />;
      case 'cafe': return <IoCafeOutline />;
      case 'restaurant': return <IoRestaurantOutline />;
      case 'museum': return <IoBookmarkOutline />;
      case 'beach': return <IoImagesOutline />;
      case 'temple': return <IoGiftOutline />;
      default: return <IoLocationOutline />;
    }
  };

  if (loading) {
    return (
      <div className="landmark-status-canvas">
        <div className="landmark-loading-spinner"></div>
        <p>Analyzing telemetry scan logs...</p>
      </div>
    );
  }

  if (error || !landmark) {
    return (
      <div className="landmark-status-canvas">
        <div className="landmark-error-pane">
          <IoAlertCircleOutline size={36} />
          <p>{error || 'Requested landmark file missing or corrupt.'}</p>
          <button className="landmark-fallback-btn" onClick={() => navigate(-1)}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const { placeName, imageUrl, category, lumiMessage, latitude, longitude, scannedAt } = landmark;

  const formattedDate = scannedAt 
    ? new Date(scannedAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
    : 'Recently Scanned';

  return (
    <div className="landmark-detail-container">
      
      {/* --- Top Sticky Header Navigation Bar --- */}
      <div className="landmark-nav-header">
        <button className="landmark-back-puck-btn" onClick={() => navigate(-1)} aria-label="Go back">
          <IoArrowBackOutline />
        </button>
        <h2>Scan Manifest</h2>
      </div>

      {/* --- Main Card Body Layout Component --- */}
      <div className="landmark-detail-card">
        
        {/* Visual Media Header Banner block */}
        <div className="landmark-media-header">
          <img src={imageUrl || 'https://images.unsplash.com/photo-1564507592333-c60657eea523?q=80&w=600&auto=format&fit=crop'} alt={placeName} className="landmark-main-img" />
          <div className="landmark-media-overlay" />
          
          {/* Dynamic Floating Category Pill Tag */}
          <span className="landmark-category-pill">
            {getCategoryIcon(category)}
            <span className="category-text">{category || 'Landmark'}</span>
          </span>

          {/* Interactive Hearts Zooba style 3D buttons */}
          <button 
            className={`landmark-fav-action-btn ${favourite ? 'active-heart' : ''}`}
            onClick={handleFavouriteToggle}
            aria-label="Toggle Favourite"
          >
            {favourite ? <IoHeart /> : <IoHeartOutline />}
          </button>
        </div>

        {/* Primary Content Container Context */}
        <div className="landmark-body-content">
          
          <div className="landmark-title-row">
            <h1 className="landmark-heading-title">{placeName}</h1>
            <div className="landmark-meta-date">
              <IoCalendarOutline className="meta-icon" />
              <span>Captured: {formattedDate}</span>
            </div>
          </div>

          {/* Lumi AI Assistant Dialogue System - Exact UI Theme Match */}
          {lumiMessage && (
            <div className="landmark-lumi-bubble-glow">
              <div className="landmark-lumi-avatar">
                <span role="img" aria-label="Lumi Bunny">🐰</span>
              </div>
              <div className="landmark-lumi-text-pane">
                <span className="landmark-lumi-label">Lumi Spark</span>
                <p className="landmark-lumi-quote">{lumiMessage}</p>
              </div>
            </div>
          )}

          {/* Action Maps Link trigger footer rows */}
          {latitude && longitude && (
            <button className="landmark-explore-map-btn" onClick={openGoogleMaps}>
              <IoLocationOutline className="btn-icon" />
              <span>View Location Coordinates</span>
            </button>
          )}

        </div>
      </div>

    </div>
  );
};

export default LandmarkDetails;