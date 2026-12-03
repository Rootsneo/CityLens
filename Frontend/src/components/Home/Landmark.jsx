import React, { useState } from 'react';
import { 
  IoHeart, 
  IoHeartOutline, 
  IoLocationOutline, 
  IoCalendarOutline, 
  IoCompassOutline,
  IoBookmarkOutline,
  IoCafeOutline,
  IoRestaurantOutline,
  IoGiftOutline,
  IoImagesOutline
} from 'react-icons/io5';
import './index.css';

const LandmarkScanCard = ({ data, onToggleFavourite }) => {
  if (!data) {
    return <div className="landmark-error">No scan data available...</div>;
  }

  const {
    placeName,
    imageUrl,
    category,
    lumiMessage,
    isFavourite,
    latitude,
    longitude,
    scannedAt
  } = data;

  const [favourite, setFavourite] = useState(isFavourite);

  const handleFavouriteClick = (e) => {
    e.stopPropagation();
    const newFavouriteState = !favourite;
    setFavourite(newFavouriteState);
    if (onToggleFavourite) {
      onToggleFavourite(newFavouriteState);
    }
  };

  const openGoogleMaps = () => {
    if (latitude && longitude) {
      const mapUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
      window.open(mapUrl, '_blank');
    }
  };

  // Helper to dynamically get representative category icons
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

  // Format scan date cleanly
  const formattedDate = scannedAt 
    ? new Date(scannedAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
    : 'Recently Scanned';

  return (
    <div className="landmark-card-wrapper">
      
      {/* Visual Image Banner & Category Tags */}
      <div className="landmark-media-header">
        <img src={imageUrl} alt={placeName} className="landmark-main-img" />
        <div className="landmark-media-overlay" />
        
        {/* Dynamic Category Pill Tag */}
        <span className="landmark-category-pill">
          {getCategoryIcon(category)}
          <span className="category-text">{category || 'Other'}</span>
        </span>

        {/* Floating Interactive Favourite Action Button */}
        <button 
          className={`landmark-fav-action-btn ${favourite ? 'active-heart' : ''}`}
          onClick={handleFavouriteClick}
          aria-label="Toggle Favourite"
        >
          {favourite ? <IoHeart /> : <IoHeartOutline />}
        </button>
      </div>

      {/* Primary Context Card Body */}
      <div className="landmark-body-content">
        
        <div className="landmark-title-row">
          <h2 className="landmark-heading-title">{placeName}</h2>
          <div className="landmark-meta-date">
            <IoCalendarOutline className="meta-icon" />
            <span>{formattedDate}</span>
          </div>
        </div>

        {/* Lumi AI Assistant Dialogue - Exact UI Theme Match */}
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

        {/* Action Options Footer Row */}
        {latitude && longitude && (
          <button className="landmark-explore-map-btn" onClick={openGoogleMaps}>
            <IoLocationOutline className="btn-icon" />
            <span>View Location Coordinates</span>
          </button>
        )}

      </div>
    </div>
  );
};

export default LandmarkScanCard;