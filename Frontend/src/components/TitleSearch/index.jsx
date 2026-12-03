import React, { useState, useEffect } from 'react';
import { IoSearchOutline, IoCompassOutline, IoMapOutline, IoTimeOutline, IoAlertCircleOutline, IoArrowBackOutline } from 'react-icons/io5';
import './index.css';
import Cookies from 'js-cookie'
import { useSearchParams, useNavigate } from 'react-router-dom';

const GallerySearch = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams();
  // Reads values directly from the URL path string (?type=...)
  const type = searchParams.get('type') || 'itinerary';
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch from your express endpoint using native fetch
  useEffect(() => {
    const fetchGalleryData = async () => {
      const token = Cookies.get('token')
      if (!type || (type !== 'itinerary' && type !== 'landmark')) {
        setError("Invalid display type provided. Must be 'itinerary' or 'landmark'.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`http://localhost:5000/api/gallery?type=${type}`,{
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        const result = await response.json();
        console.log(result)

        if (response.ok && result.success) {
          setItems(result.data || []);
          setFilteredItems(result.data || []);
        } else {
          throw new Error(result.message || 'Failed to fetch items');
        }
      } catch (err) {
        setError(err.message || 'An unexpected connection error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchGalleryData();
  }, []);

  // Handle live client-side matching based on title or placeName
  useEffect(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) {
      setFilteredItems(items);
      return;
    }

    const filtered = items.filter((item) => {
      const fieldToSearch = type === 'itinerary' ? item.title : item.placeName;
      return fieldToSearch?.toLowerCase().includes(query);
    });

    setFilteredItems(filtered);
  }, [searchQuery, items, type]);

  return (
    <div className="gallery-search-container">
      
      {/* Header Segment */}
      <div className="gallery-header-section">
        <button 
          className="gallery-back-btn" 
          onClick={() => navigate('/')} 
          aria-label="Go back home"
        >
          <IoArrowBackOutline />
        </button>
        
        <div className="gallery-header-text-block">
          <h1 className="gallery-main-heading">
            Saved {type === 'itinerary' ? 'Journeys' : 'Discoveries'}
          </h1>
          <p className="gallery-sub-label">
            {type === 'itinerary' 
              ? 'Browse your AI-generated routing roadmaps' 
              : 'Review historic milestones scanned on your journeys'}
          </p>
        </div>
      </div>

      {/* Modern High-Tech Search Input Field */}
      <div className="gallery-search-bar-wrapper">
        <IoSearchOutline className="gallery-search-icon" />
        <input
          type="text"
          placeholder={`Search by ${type === 'itinerary' ? 'itinerary title' : 'landmark name'}...`}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="gallery-search-input"
        />
        {searchQuery && (
          <button className="gallery-clear-search-btn" onClick={() => setSearchQuery('')}>
            ✕
          </button>
        )}
      </div>

      {/* Interactive Core Conditional Views Grid Layout */}
      {loading && (
        <div className="gallery-status-state">
          <div className="gallery-loading-spinner"></div>
          <p>Syncing gallery logs...</p>
        </div>
      )}

      {error && (
        <div className="gallery-status-state gallery-error-glow">
          <IoAlertCircleOutline className="status-icon" />
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && filteredItems.length === 0 && (
        <div className="gallery-status-state">
          <IoCompassOutline className="status-icon empty-state-icon" />
          <p>No matching {type === 'itinerary' ? 'itineraries' : 'landmarks'} found.</p>
        </div>
      )}

      {!loading && !error && filteredItems.length > 0 && (
        <div className="gallery-cards-grid">
          {filteredItems.map((item) => (
            <div key={item._id} className="gallery-item-card-glow">
              
              {type === 'landmark' ? (
                /* Landmark Card Template Layout */
                <div className="gallery-card-media-layout" onClick={() => {navigate(`/landmark?id=${item._id}`)}}>
                  <div className="gallery-img-container">
                    <img src={item.imageUrl} alt={item.placeName} className="gallery-card-img" />
                    <div className="gallery-card-gradient-overlay" />
                  </div>
                  <div className="gallery-card-body">
                    <h3 className="gallery-card-title">{item.placeName}</h3>
                    <span className="gallery-type-badge landmark-badge">
                      <IoCompassOutline /> Landmark Scan
                    </span>
                  </div>
                </div>
              ) : (
                /* Itinerary Card Template Layout */
                <div className="gallery-card-text-layout" onClick={() => {navigate(`/itinerary?id=${item._id}`)}}>
                  <div className="gallery-card-body">
                    <span className="gallery-type-badge itinerary-badge">
                      <IoMapOutline /> Travel Itinerary
                    </span>
                    <h3 className="gallery-card-title">{item.title || `${item.city} Exploration`}</h3>
                    
                    <div className="gallery-itinerary-meta-row">
                      <div className="gallery-meta-pill">
                        <IoCompassOutline className="meta-icon" />
                        <span>{item.city}</span>
                      </div>
                      <div className="gallery-meta-pill">
                        <IoTimeOutline className="meta-icon" />
                        <span>{item.duration}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default GallerySearch;