import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  IoArrowBackOutline, 
  IoMailOutline, 
  IoLanguageOutline, 
  IoCompassOutline, 
  IoLocationOutline,
  IoAlertCircleOutline,
  IoPencilOutline,
  IoCheckmarkSharp,
  IoCloseSharp
} from 'react-icons/io5';
import Cookies from 'js-cookie';
import './index.css';

const Profile = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Editing UI Toggle States
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: '',
    profileImage: '',
    interests: ''
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = Cookies.get('token');

      const response = await fetch('http://localhost:5000/api/user/profile', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setUserData(result.data);
        // Initialize mutable edit form states with current backend data
        setEditForm({
          fullName: result.data.fullName || '',
          profileImage: result.data.profileImage || '',
          interests: result.data.preferences?.interests || ''
        });
      } else {
        throw new Error(result.message || 'Failed to load profile details.');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
  };

  const startEditing = () => {
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    // Reset data fields back to active server state mapping definitions
    setEditForm({
      fullName: userData.fullName || '',
      profileImage: userData.profileImage || '',
      interests: userData.preferences?.interests || ''
    });
  };

  const saveProfileUpdates = async () => {
    try {
      setIsSaving(true);
      const token = Cookies.get('token');

      // Update API request configuration payload payload mapper
      const response = await fetch('http://localhost:5000/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          fullName: editForm.fullName,
          profileImage: editForm.profileImage,
          preferences: {
            ...userData.preferences,
            interests: editForm.interests
          }
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setUserData(result.data);
        setIsEditing(false);
      } else {
        alert(result.message || 'Failed to save configuration changes.');
      }
    } catch (err) {
      alert('Network connectivity loss occurred during saving update loops.');
    } finally {
      setIsSaving(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'EX';
    const parts = name.trim().split(' ');
    if (parts.length > 1) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return parts[0][0].toUpperCase();
  };

  if (loading) {
    return (
      <div className="profile-status-screen">
        <div className="profile-loading-spinner"></div>
        <p>Syncing agent file...</p>
      </div>
    );
  }

  if (error || !userData) {
    return (
      <div className="profile-status-screen">
        <div className="profile-error-glow">
          <IoAlertCircleOutline size={32} />
          <p>{error || 'User profile data corrupted or missing.'}</p>
          <button className="profile-error-back-btn" onClick={() => navigate('/')}>
            Return Home
          </button>
        </div>
      </div>
    );
  }

  const { fullName, email, profileImage, preferences, visitedPlaces, totalItineraries, totalLandmarkScans } = userData;

  return (
    <div className="profile-container">
      
      {/* --- Top Header Action Row Navigation Layout --- */}
      <div className="profile-header-nav">
        <button className="profile-back-btn" onClick={() => navigate('/')} aria-label="Go back">
          <IoArrowBackOutline />
        </button>
        <h2>Explorer Profile</h2>

        {/* Global Save/Edit Action Toggle Pill States */}
        {!isEditing ? (
          <button className="profile-edit-toggle-action-btn" onClick={startEditing}>
            <IoPencilOutline /> <span>Edit</span>
          </button>
        ) : (
          <div className="profile-editing-actions-wrapper">
            <button 
              className="profile-action-circle-btn cancel" 
              onClick={cancelEditing}
              disabled={isSaving}
            >
              <IoCloseSharp />
            </button>
            <button 
              className="profile-action-circle-btn confirm" 
              onClick={saveProfileUpdates}
              disabled={isSaving}
            >
              {isSaving ? <div className="btn-mini-spinner"></div> : <IoCheckmarkSharp />}
            </button>
          </div>
        )}
      </div>

      {/* --- Main Identity Badge Card Section --- */}
      <div className="profile-hero-card">
        <div className="avatar-wrapper">
          {editForm.profileImage || profileImage ? (
            <img 
              src={isEditing ? editForm.profileImage : profileImage} 
              alt={fullName} 
              className="profile-avatar-img"
            />
          ) : (
            <div className="profile-avatar-placeholder">
              {getInitials(isEditing ? editForm.fullName : fullName)}
            </div>
          )}
          <div className="avatar-online-ping"></div>
        </div>

        {/* Dynamic Input render state for Name field toggling updates */}
        {!isEditing ? (
          <h1 className="profile-name-heading">{fullName}</h1>
        ) : (
          <div className="edit-input-field-group">
            <label className="edit-input-sublabel">Full Identity Name</label>
            <input 
              type="text"
              name="fullName"
              value={editForm.fullName}
              onChange={handleInputChange}
              className="profile-inline-input text-center-align"
              placeholder="Enter name..."
            />
          </div>
        )}
        
        {/* Profile Image URL String Input row displays only if mode active */}
        {isEditing && (
          <div className="edit-input-field-group width-full-scale margin-top-sm">
            <label className="edit-input-sublabel">Avatar Vector Mesh URL</label>
            <input 
              type="text"
              name="profileImage"
              value={editForm.profileImage}
              onChange={handleInputChange}
              className="profile-inline-input"
              placeholder="https://images.unsplash.com/photo-..."
            />
          </div>
        )}

        <div className="profile-meta-email">
          <IoMailOutline className="meta-icon" />
          <span>{email}</span>
        </div>
      </div>

      {/* --- Preferences Setup Matrix --- */}
      <div className="profile-section-panel">
        <h3 className="section-title">Core Directives</h3>
        
        <div className="preference-meta-grid">
          <div className="pref-item-node-flex-column">
            <div className="pref-item-node width-full-scale-override">
              <div className="pref-label-row">
                <IoCompassOutline className="node-icon cyan" />
                <span>Interests Matrix Array</span>
              </div>
              
              {!isEditing && (
                <span className="pref-value-tag">
                  {preferences?.interests || 'Adventure & Exploration'}
                </span>
              )}
            </div>

            {/* Interest selection toggles inputs render inside active container box */}
            {isEditing && (
              <div className="editing-select-wrapper width-full-scale">
                <input 
                  type="text"
                  name="interests"
                  value={editForm.interests}
                  onChange={handleInputChange}
                  className="profile-inline-input border-focus-glow"
                  placeholder="e.g. Food, History, Nature, Adventure"
                />
                <span className="input-helper-tip">Separate nodes with commas</span>
              </div>
            )}
          </div>

          <div className="pref-item-node">
            <div className="pref-label-row">
              <IoLanguageOutline className="node-icon pink" />
              <span>Language Matrix</span>
            </div>
            <span className="pref-value-tag">{preferences?.language || 'English'}</span>
          </div>
        </div>

        {/* Analytic Tracker counters numbers */}
        <div className="profile-quick-stats-row">
          <div className="stat-pill-box">
            <span className="stat-counter">{totalLandmarkScans || 0}</span>
            <span className="stat-label">Scans Logged</span>
          </div>
          <div className="stat-pill-box">
            <span className="stat-counter">{totalItineraries || 0}</span>
            <span className="stat-label">Saved Tracks</span>
          </div>
        </div>
      </div>

      {/* --- Visited Places Registry Logs --- */}
      <div className="profile-section-panel">
        <h3 className="section-title">Travel Registry History</h3>
        
        {(!visitedPlaces || visitedPlaces.length === 0) ? (
          <div className="empty-history-notice">
            <IoLocationOutline className="empty-icon" />
            <p>No deployment telemetry logged yet. Scanned landmarks will appear here.</p>
          </div>
        ) : (
          <div className="visited-places-timeline">
            {visitedPlaces.map((place, index) => (
              <div key={place.placeId || index} className="timeline-event-card">
                <div className="timeline-indicator-node">
                  <div className="node-dot-core"></div>
                </div>
                <div className="timeline-content-pane">
                  <h4>{place.placeName}</h4>
                  <p className="timeline-date-stamp">
                    Logged: {place.visitedAt ? new Date(place.visitedAt).toLocaleDateString() : 'Recent'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default Profile;