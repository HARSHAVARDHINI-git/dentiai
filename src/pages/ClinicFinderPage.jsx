import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { Modal } from '../components/common/Modal';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Search,
  Filter,
  Phone,
  Clock,
  Star,
  ShieldCheck,
  Calendar,
  User,
  CheckCircle2,
  AlertCircle,
  Navigation,
  Map as MapIcon,
  Grid,
  ExternalLink,
  LocateFixed,
  AlertTriangle,
  RotateCcw,
  Loader2,
  Stethoscope
} from 'lucide-react';

// Haversine formula to compute geodesic distance in kilometers between two GPS coordinates
function calculateHaversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's mean radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export const ClinicFinderPage = () => {
  const { addToast } = useApp();
  const { user, token, isGuest } = useAuth();
  const [searchParams] = useSearchParams();
  const initialEmergency = searchParams.get('emergency') === 'true';

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [maxDistanceKm, setMaxDistanceKm] = useState('all'); // '5' | '10' | '25' | 'all'
  const [emergencyOnly, setEmergencyOnly] = useState(initialEmergency);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'map'
  const [mapProvider, setMapProvider] = useState('osm'); // 'osm' | 'interactive'

  // Geolocation States
  const [userLocation, setUserLocation] = useState(null); // { lat, lng }
  const [geoState, setGeoState] = useState('idle'); // 'idle' | 'loading' | 'granted' | 'denied' | 'error'
  const [geoErrorMessage, setGeoErrorMessage] = useState('');

  // Booking Modal State
  const [clinics, setClinics] = useState([]);
  const [selectedClinicForBooking, setSelectedClinicForBooking] = useState(null);
  const [activeMapPin, setActiveMapPin] = useState(null);

  // Verified Doctors State
  const [verifiedDoctors, setVerifiedDoctors] = useState([]);
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState(null);
  const [doctorSlots, setDoctorSlots] = useState([]);
  const [activeDirectoryView, setActiveDirectoryView] = useState('clinics'); // 'clinics' | 'doctors'
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  // Fetch verified clinics and doctors from backend
  useEffect(() => {
    fetch('/api/clinics/')
      .then(res => res.json())
      .then(data => {
        if (data?.results && Array.isArray(data.results)) {
          const formatted = data.results.map(c => ({
            ...c,
            image: c.image_url || c.imageUrl || c.image || 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=500&q=80',
            imageUrl: c.image_url || c.imageUrl || c.image || 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=500&q=80',
            reviews: c.reviews_count ?? c.reviewsCount ?? c.reviews ?? 0,
            reviewsCount: c.reviews_count ?? c.reviewsCount ?? c.reviews ?? 0,
            leadDoctor: c.lead_doctor || c.leadDoctor || 'Lead Dental Surgeon',
            openHours: c.open_hours || c.openHours,
            emergency24x7: c.emergency_24x7 ?? c.emergency24x7,
            directionsUrl: c.directions_url || c.directionsUrl,
          }));
          setClinics(formatted);
          if (formatted.length > 0) setActiveMapPin(formatted[0]);
        }
      })
      .catch(() => { setClinics([]); setActiveMapPin(null); });

    fetch('/api/doctors/')
      .then(res => res.json())
      .then(data => {
        if (data?.doctors) {
          setVerifiedDoctors(data.doctors);
        }
      })
      .catch(() => { setVerifiedDoctors([]); });
  }, []);

  const [bookingData, setBookingData] = useState({
    patientName: user?.name || '',
    phone: user?.phone || '',
    date: new Date().toISOString().split('T')[0],
    time: '',
    reason: '6-Month Preventive Checkup & Scaling'
  });

  // Fetch real-time available slots for doctor & date
  const fetchDoctorSlots = (doctorId, dateStr) => {
    if (!doctorId) return;
    fetch(`/api/doctors/${doctorId}/slots/?date=${dateStr}`)
      .then(res => res.json())
      .then(data => {
        if (data?.slots) {
          setDoctorSlots(data.slots);
          // Set first available time
          const firstAvail = data.slots.find(s => s.is_available);
          if (firstAvail) {
            setBookingData(prev => ({ ...prev, time: firstAvail.time }));
          }
        }
      })
      .catch(() => { /* fallback */ });
  };

  useEffect(() => {
    if (selectedDoctorForBooking && bookingData.date) {
      fetchDoctorSlots(selectedDoctorForBooking.id, bookingData.date);
    }
  }, [selectedDoctorForBooking, bookingData.date]);

  // Explicit simulated API error state for testing robustness
  const [simulatedError, setSimulatedError] = useState(false);

  // Request location only after explicit user action
  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      setGeoState('error');
      setGeoErrorMessage('Geolocation is not supported by your browser. Please use manual city or postal code search.');
      return;
    }

    setGeoState('loading');
    setGeoErrorMessage('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        setGeoState('granted');
        addToast({
          title: 'Location Acquired 📍',
          message: 'Distances to verified dental facilities have been recalculated accurately.',
          type: 'success'
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setGeoState('denied');
          setGeoErrorMessage('Location permission was denied. You can continue searching manually by city, area, or postal code below.');
          addToast({
            title: 'Location Access Denied',
            message: 'Manual search is fully active.',
            type: 'warning'
          });
        } else {
          setGeoState('error');
          setGeoErrorMessage('Could not determine your GPS location. Please try again or use the manual search bar.');
        }
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  };

  // Compute calculated clinics with accurate dynamic distances
  const clinicsWithDistance = clinics.map(clinic => {
    let calculatedKm = null;
    let distanceString = clinic.distance;

    if (userLocation && clinic.lat && clinic.lng) {
      calculatedKm = calculateHaversineKm(userLocation.lat, userLocation.lng, clinic.lat, clinic.lng);
      distanceString = `${calculatedKm.toFixed(1)} km away`;
    }

    return {
      ...clinic,
      calculatedKm,
      displayDistance: distanceString
    };
  });

  // Filter logic
  const filteredClinics = clinicsWithDistance.filter(c => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      (c.area && c.area.toLowerCase().includes(q)) ||
      (c.postcode && c.postcode.toLowerCase().includes(q)) ||
      (c.leadDoctor && c.leadDoctor.toLowerCase().includes(q)) ||
      c.specialties.some(s => s.toLowerCase().includes(q));

    const matchesCity = selectedCity === 'All' || c.city === selectedCity;
    const matchesCategory = selectedCategory === 'All' || c.category === selectedCategory;
    const matchesEmergency = !emergencyOnly || c.emergency24x7;

    let matchesDistance = true;
    if (maxDistanceKm !== 'all' && c.calculatedKm !== null) {
      matchesDistance = c.calculatedKm <= parseFloat(maxDistanceKm);
    }

    return matchesSearch && matchesCity && matchesCategory && matchesEmergency && matchesDistance;
  });

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!token || isGuest) {
      addToast({ title: 'Sign in required', message: 'Please sign in with a patient account before booking an appointment.', type: 'error' });
      return;
    }
    const clinicId = selectedClinicForBooking?.id || selectedDoctorForBooking?.clinic?.id;
    if (!clinicId || !bookingData.patientName.trim() || !bookingData.phone.trim() || !bookingData.date || !bookingData.time) {
      addToast({ title: 'Missing booking details', message: 'Choose a real clinic/doctor and complete all required booking fields.', type: 'error' });
      return;
    }
    setIsSubmittingBooking(true);

    const payload = {
      clinic: clinicId,
      doctor: selectedDoctorForBooking?.id || null,
      patient_name: bookingData.patientName,
      phone: bookingData.phone,
      appointment_date: bookingData.date,
      date: bookingData.date,
      time_slot: bookingData.time,
      time: bookingData.time,
      reason: bookingData.reason,
      booking_type: 'online'
    };

    try {
      const res = await fetch('/api/clinics/book/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Token ${token}` },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        addToast({
          title: 'Appointment Confirmed! 📅',
          message: `Consultation reserved with ${selectedDoctorForBooking ? selectedDoctorForBooking.doctor_name : (selectedClinicForBooking?.name || 'Clinic')} on ${bookingData.date} at ${bookingData.time}.`,
          type: 'success',
          duration: 5000
        });
        setSelectedClinicForBooking(null);
        setSelectedDoctorForBooking(null);
      } else {
        addToast({
          title: 'Slot Reservation Conflict',
          message: data.message || 'This time slot could not be booked. Please choose an alternate slot.',
          type: 'error',
          duration: 6000
        });
      }
    } catch (err) {
      addToast({
        title: 'Booking not submitted',
        message: 'The server could not confirm this appointment. Please check your connection and try again.',
        type: 'error'
      });
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedCity('All');
    setSelectedCategory('All');
    setMaxDistanceKm('all');
    setEmergencyOnly(false);
    setSimulatedError(false);
  };

  return (
    <div style={{ padding: '2.5rem 0 5rem' }}>
      <div className="container">
        {/* Top Header */}
        <div style={{ textAlign: 'center', maxWidth: 740, margin: '0 auto 2.5rem' }}>
          <span className="badge badge-teal" style={{ marginBottom: '0.75rem' }}>Verified Clinical Directory</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 800, marginBottom: '0.75rem' }}>
            Hospital & Dental <span className="gradient-text">Clinic Finder</span>
          </h1>
          <p style={{ fontSize: '1.02rem', color: 'var(--text-muted)' }}>
            Locate accredited dental hospitals, 24/7 acute trauma units, and pediatric or orthodontic specialists near you. Real verified coordinates, contact numbers, and navigation.
          </p>
        </div>

        {/* Permission Denied Notice (if triggered) */}
        {geoState === 'denied' && (
          <div
            style={{
              padding: '12px 18px',
              borderRadius: '16px',
              background: '#fffbeb',
              border: '1px solid #fde68a',
              color: '#92400e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.5rem',
              gap: '12px',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <AlertCircle size={20} color="#b45309" />
              <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                {geoErrorMessage}
              </div>
            </div>
            <button
              onClick={() => setGeoState('idle')}
              style={{ background: 'transparent', border: 'none', color: '#b45309', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}
            >
              Dismiss Notice
            </button>
          </div>
        )}

        {/* Location Error Notice */}
        {geoState === 'error' && (
          <div
            style={{
              padding: '12px 18px',
              borderRadius: '16px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.5rem',
              gap: '12px',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <AlertTriangle size={20} color="#ef4444" />
              <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                {geoErrorMessage}
              </div>
            </div>
            <button
              onClick={handleRequestLocation}
              className="btn btn-secondary btn-sm"
              style={{ color: '#ef4444' }}
            >
              <RotateCcw size={14} /> Retry Location
            </button>
          </div>
        )}

        {/* Filter Controls Bar */}
        <div
          className="glass-panel"
          style={{
            padding: '1.5rem',
            borderRadius: '24px',
            marginBottom: '2rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}
        >
          {/* Row 1: Manual Search & Geolocation Button */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 260 }}>
              <Search size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by city, area, postcode (e.g. 10001), doctor, or treatment..."
                className="input-field"
                style={{ paddingLeft: '40px', borderRadius: '12px' }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                >
                  ✕
                </button>
              )}
            </div>

            {/* Geolocation Button */}
            <button
              onClick={handleRequestLocation}
              disabled={geoState === 'loading'}
              className="btn btn-secondary"
              style={{
                borderRadius: '12px',
                padding: '0 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: userLocation ? 'var(--teal-subtle)' : undefined,
                color: userLocation ? 'var(--teal-dark)' : undefined,
                borderColor: userLocation ? 'rgba(13, 148, 136, 0.4)' : undefined
              }}
              title="Request GPS location permission to calculate real distances"
            >
              {geoState === 'loading' ? (
                <>
                  <Loader2 size={16} className="spin-animation" />
                  <span>Locating...</span>
                </>
              ) : userLocation ? (
                <>
                  <CheckCircle2 size={16} color="var(--teal-primary)" />
                  <span>Using My Location</span>
                </>
              ) : (
                <>
                  <LocateFixed size={16} color="var(--teal-primary)" />
                  <span>Use My Location</span>
                </>
              )}
            </button>
          </div>

          {/* Row 2: Secondary Filters (City, Category, Distance, Emergency, View) */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
              {/* City Filter */}
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="select-field"
                style={{ width: 140, borderRadius: '10px', fontSize: '0.85rem' }}
              >
                <option value="All">All Regions</option>
                <option value="Metro City">Metro City</option>
                <option value="Uptown District">Uptown District</option>
                <option value="Westside">Westside</option>
              </select>

              {/* Category Filter */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="select-field"
                style={{ width: 150, borderRadius: '10px', fontSize: '0.85rem' }}
              >
                <option value="All">All Categories</option>
                <option value="Emergency">🚨 Emergency Trauma</option>
                <option value="Pediatric">👶 Pediatric Care</option>
                <option value="Orthodontics">🦷 Orthodontics</option>
                <option value="General">🩺 General Dentistry</option>
              </select>

              {/* Distance Filter */}
              <select
                value={maxDistanceKm}
                onChange={(e) => setMaxDistanceKm(e.target.value)}
                className="select-field"
                style={{ width: 145, borderRadius: '10px', fontSize: '0.85rem' }}
              >
                <option value="all">Any Distance</option>
                <option value="5">Within 5 km</option>
                <option value="10">Within 10 km</option>
                <option value="25">Within 25 km</option>
              </select>

              {/* Emergency 24/7 Filter Switch */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  userSelect: 'none',
                  padding: '7px 12px',
                  borderRadius: '10px',
                  background: emergencyOnly ? '#fef2f2' : 'transparent',
                  border: emergencyOnly ? '1px solid #fecaca' : '1px solid var(--card-border)'
                }}
              >
                <input
                  type="checkbox"
                  checked={emergencyOnly}
                  onChange={(e) => setEmergencyOnly(e.target.checked)}
                  style={{ accentColor: '#ef4444', width: 16, height: 16 }}
                />
                <span style={{ fontSize: '0.84rem', fontWeight: 700, color: emergencyOnly ? '#ef4444' : 'var(--text-main)' }}>
                  🚨 24/7 Emergency Only
                </span>
              </label>
            </div>

            {/* View Mode & Map Toggle */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ display: 'flex', background: 'rgba(0,0,0,0.05)', padding: '3px', borderRadius: '10px' }}>
                <button
                  onClick={() => setViewMode('grid')}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    background: viewMode === 'grid' ? '#fff' : 'transparent',
                    color: viewMode === 'grid' ? 'var(--teal-primary)' : 'var(--text-muted)',
                    fontWeight: 600,
                    fontSize: '0.82rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                    border: 'none'
                  }}
                >
                  <Grid size={15} /> Grid
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    background: viewMode === 'map' ? '#fff' : 'transparent',
                    color: viewMode === 'map' ? 'var(--teal-primary)' : 'var(--text-muted)',
                    fontWeight: 600,
                    fontSize: '0.82rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                    border: 'none'
                  }}
                >
                  <MapIcon size={15} /> Map View
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* SIMULATED API ERROR STATE */}
        {simulatedError ? (
          <div
            className="glass-panel"
            style={{
              padding: '3rem 1.5rem',
              borderRadius: '24px',
              textAlign: 'center',
              maxWidth: 540,
              margin: '2rem auto'
            }}
          >
            <div style={{ width: 64, height: 64, borderRadius: '20px', background: '#fee2e2', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              <AlertTriangle size={32} />
            </div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
              Dental Directory Service Offline
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Unable to reach the live geospatial clinic database. You can retry the connection or view cached directory listings.
            </p>
            <button onClick={() => setSimulatedError(false)} className="btn btn-primary">
              <RotateCcw size={16} /> Reconnect to Clinic Directory
            </button>
          </div>
        ) : viewMode === 'map' ? (
          /* MAP VIEW: OPENSTREETMAP / GEOGRAPHIC PINS */
          <div
            className="glass-panel"
            style={{
              borderRadius: '24px',
              overflow: 'hidden',
              marginBottom: '2rem',
              position: 'relative'
            }}
          >
            {/* Map Header with Map Provider Toggle */}
            <div style={{ padding: '12px 18px', background: 'var(--card-bg, #fff)', borderBottom: '1px solid var(--card-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapIcon size={16} color="var(--teal-primary)" />
                <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>Geographic Clinic Map</span>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  onClick={() => setMapProvider('osm')}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    fontWeight: mapProvider === 'osm' ? 700 : 500,
                    background: mapProvider === 'osm' ? 'var(--teal-subtle)' : 'transparent',
                    color: mapProvider === 'osm' ? 'var(--teal-primary)' : 'var(--text-muted)',
                    border: '1px solid var(--card-border)',
                    cursor: 'pointer'
                  }}
                >
                  OpenStreetMap
                </button>
                <button
                  onClick={() => setMapProvider('interactive')}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    fontWeight: mapProvider === 'interactive' ? 700 : 500,
                    background: mapProvider === 'interactive' ? 'var(--teal-subtle)' : 'transparent',
                    color: mapProvider === 'interactive' ? 'var(--teal-primary)' : 'var(--text-muted)',
                    border: '1px solid var(--card-border)',
                    cursor: 'pointer'
                  }}
                >
                  Interactive Radar
                </button>
              </div>
            </div>

            {mapProvider === 'osm' ? (
              /* OpenStreetMap Embed */
              <div style={{ height: 480, width: '100%', position: 'relative' }}>
                <iframe
                  title="OpenStreetMap Dental Clinic Directory"
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  scrolling="no"
                  marginHeight="0"
                  marginWidth="0"
                  src={activeMapPin?.lat && activeMapPin?.lng ? `https://www.openstreetmap.org/export/embed.html?bbox=${activeMapPin.lng - 0.01}%2C${activeMapPin.lat - 0.01}%2C${activeMapPin.lng + 0.01}%2C${activeMapPin.lat + 0.01}%26layer=mapnik%26marker=${activeMapPin.lat}%2C${activeMapPin.lng}` : 'about:blank'}
                  style={{ border: 0 }}
                />
                {/* Floating Active Clinic Bar: only show verified backend records */}
                {activeMapPin && <div
                  style={{
                    position: 'absolute',
                    bottom: 16,
                    left: 16,
                    right: 16,
                    maxWidth: 500,
                    background: 'var(--card-glass)',
                    backdropFilter: 'blur(10px)',
                    padding: '1rem',
                    borderRadius: '16px',
                    boxShadow: '0 15px 35px rgba(0,0,0,0.18)',
                    border: '1px solid var(--card-border)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                    <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                      {activeMapPin.name}
                    </div>
                    <span className="badge badge-emerald" style={{ fontSize: '0.72rem' }}>
                      <Star size={11} fill="#10b981" /> {activeMapPin.rating}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                    {activeMapPin.address} • {activeMapPin.displayDistance}
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <a
                      href={activeMapPin.directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1, fontSize: '0.78rem' }}
                    >
                      <Navigation size={13} /> Directions
                    </a>
                    <button
                      onClick={() => setSelectedClinicForBooking(activeMapPin)}
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1.2, fontSize: '0.78rem' }}
                    >
                      Book Visit
                    </button>
                  </div>
                </div>}
                {!activeMapPin && <div style={{ position: 'absolute', bottom: 16, left: 16, right: 16, background: 'var(--card-glass)', padding: '1rem', borderRadius: 12 }}>No verified clinic records are available from the backend yet.</div>}
              </div>
            ) : (
              /* Simulated Radar Coordinate Pins */
              <div
                style={{
                  height: 480,
                  background: 'linear-gradient(135deg, #e0f2fe 0%, #ccfbf1 50%, #e0e7ff 100%)',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    opacity: 0.25,
                    backgroundImage: 'radial-gradient(#0d9488 1.5px, transparent 1.5px), radial-gradient(#7c3aed 1.5px, transparent 1.5px)',
                    backgroundSize: '36px 36px',
                    backgroundPosition: '0 0, 18px 18px'
                  }}
                />

                {filteredClinics.map((clinic, idx) => {
                  const positions = [
                    { top: '35%', left: '30%' },
                    { top: '55%', left: '48%' },
                    { top: '25%', left: '68%' },
                    { top: '70%', left: '25%' },
                    { top: '65%', left: '72%' },
                    { top: '40%', left: '55%' }
                  ];
                  const pos = positions[idx % positions.length];
                  const isSelected = activeMapPin?.id === clinic.id;

                  return (
                    <motion.div
                      key={clinic.id}
                      onClick={() => setActiveMapPin(clinic)}
                      whileHover={{ scale: 1.15 }}
                      style={{
                        position: 'absolute',
                        top: pos.top,
                        left: pos.left,
                        cursor: 'pointer',
                        zIndex: isSelected ? 10 : 2
                      }}
                    >
                      <div
                        style={{
                          background: clinic.emergency24x7 ? '#ef4444' : 'var(--teal-primary)',
                          color: '#fff',
                          padding: '6px 12px',
                          borderRadius: '20px',
                          fontSize: '0.75rem',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          boxShadow: '0 6px 18px rgba(0,0,0,0.2)'
                        }}
                      >
                        <MapPin size={14} />
                        <span>{clinic.name.split(' ')[0]}</span>
                      </div>
                    </motion.div>
                  );
                })}

                {/* Floating Active Clinic Pin Card */}
                {activeMapPin && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 24,
                      left: 24,
                      right: 24,
                      maxWidth: 440,
                      background: 'var(--card-glass)',
                      backdropFilter: 'blur(12px)',
                      padding: '1.25rem',
                      borderRadius: '18px',
                      boxShadow: '0 15px 35px rgba(0,0,0,0.15)',
                      border: '1px solid var(--card-border)',
                      zIndex: 20
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                        {activeMapPin.name}
                      </h4>
                      <span className="badge badge-emerald">
                        <Star size={12} fill="#10b981" /> {activeMapPin.rating}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '0 0 10px' }}>
                      {activeMapPin.address} • {activeMapPin.displayDistance}
                    </p>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <a
                        href={activeMapPin.directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-sm"
                        style={{ flex: 1 }}
                      >
                        <Navigation size={14} /> Directions
                      </a>
                      <button
                        onClick={() => setSelectedClinicForBooking(activeMapPin)}
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1.2 }}
                      >
                        Book Appointment
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : null}

        {/* VERIFIED DOCTORS & SPECIALISTS SHELF */}
        {verifiedDoctors.length > 0 && (
          <div style={{ marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem' }}>
              <Stethoscope size={24} color="var(--teal-primary)" />
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                Accredited Dental Doctors & Specialists
              </h2>
              <span className="badge badge-teal" style={{ fontSize: '0.75rem' }}>Direct Doctor Consultations</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
              {verifiedDoctors.map(doc => (
                <div
                  key={doc.id}
                  className="glass-panel"
                  style={{
                    padding: '1.5rem',
                    borderRadius: '20px',
                    background: 'var(--card-bg)',
                    border: '1px solid rgba(13, 148, 136, 0.25)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.04)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div>
                        <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                          {doc.doctor_name}
                        </h4>
                        <div style={{ fontSize: '0.82rem', color: 'var(--teal-dark)', fontWeight: 600, marginTop: '2px' }}>
                          {doc.specialization}
                        </div>
                      </div>
                      <span className="badge badge-teal" style={{ fontSize: '0.72rem' }}>
                        ⭐ {doc.rating ?? 'Not rated'}
                      </span>
                    </div>

                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4, margin: '8px 0 12px' }}>
                      {doc.qualification} • {doc.experience_years}+ Years Experience • License #{doc.license_number}
                    </p>

                    <div style={{ fontSize: '0.82rem', color: 'var(--text-main)', marginBottom: '16px' }}>
                      🏥 {doc.clinic_name} • Fee: <strong style={{ color: 'var(--teal-primary)' }}>${doc.consultation_fee}</strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDoctorForBooking(doc);
                      setSelectedClinicForBooking(doc.clinic || { name: doc.clinic_name, leadDoctor: doc.doctor_name, address: doc.clinic_address });
                      fetchDoctorSlots(doc.id, bookingData.date);
                    }}
                    className="btn btn-primary btn-sm"
                    style={{ width: '100%', borderRadius: '12px' }}
                  >
                    <Calendar size={14} /> Book Consultation with {doc.doctor_name.split(' ')[1] || 'Doctor'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CLINIC CARDS GRID OR NO RESULTS STATE */}
        {filteredClinics.length > 0 ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '1.75rem'
            }}
          >
            {filteredClinics.map(clinic => (
              <div
                key={clinic.id}
                className="glass-panel"
                style={{
                  borderRadius: '20px',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: 'var(--shadow-md)'
                }}
              >
                <div>
                  {/* Photo & Badges */}
                  <div style={{ position: 'relative', height: 160, overflow: 'hidden' }}>
                    <img
                      src={clinic.image || clinic.imageUrl || 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=500&q=80'}
                      alt={clinic.name}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=500&q=80';
                      }}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    {clinic.emergency24x7 && (
                      <div style={{ position: 'absolute', top: 12, right: 12 }}>
                        <span className="badge" style={{ background: '#ef4444', color: '#fff', fontWeight: 800 }}>
                          24/7 EMERGENCY
                        </span>
                      </div>
                    )}
                    <div style={{ position: 'absolute', bottom: 12, left: 12 }}>
                      <span className="badge" style={{ background: 'var(--card-bg)', color: 'var(--text-main)', border: '1px solid var(--card-border)', fontWeight: 700 }}>
                        <MapPin size={12} color="var(--teal-primary)" /> {clinic.displayDistance}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                        {clinic.city} {clinic.area ? `• ${clinic.area}` : ''} {clinic.postcode ? `(${clinic.postcode})` : ''}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '3px', color: '#f59e0b', fontSize: '0.85rem', fontWeight: 700 }}>
                        <Star size={14} fill="#f59e0b" /> {clinic.rating} {clinic.reviews || clinic.reviewsCount ? `(${clinic.reviews || clinic.reviewsCount})` : ''}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '6px', color: 'var(--text-main)' }}>
                      {clinic.name}
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                      {clinic.address}
                    </p>

                    <div style={{ fontSize: '0.82rem', color: 'var(--teal-dark)', fontWeight: 600, marginBottom: '10px' }}>
                      Lead: {clinic.leadDoctor}
                    </div>

                    {/* Specialty Tags */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '1rem' }}>
                      {clinic.specialties.map((s, idx) => (
                        <span key={idx} className="badge badge-teal" style={{ fontSize: '0.7rem' }}>
                          {s}
                        </span>
                      ))}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <Clock size={14} /> {clinic.openHours}
                    </div>
                  </div>
                </div>

                {/* Card Actions: Call, Directions, Book */}
                <div
                  style={{
                    padding: '1rem 1.5rem 1.5rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px',
                    borderTop: '1px solid var(--card-border)'
                  }}
                >
                  <a
                    href={`tel:${clinic.phone}`}
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1 }}
                    title={`Call ${clinic.phone}`}
                  >
                    <Phone size={14} />
                    <span>Call</span>
                  </a>
                  <a
                    href={clinic.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1.2 }}
                    title="Open Navigation in Google Maps"
                  >
                    <Navigation size={14} />
                    <span>Directions</span>
                  </a>
                  <button
                    onClick={() => setSelectedClinicForBooking(clinic)}
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1.5 }}
                  >
                    <Calendar size={14} />
                    <span>Book Visit</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* NO RESULTS STATE */
          <div
            className="glass-panel"
            style={{
              padding: '3rem 1.5rem',
              borderRadius: '24px',
              textAlign: 'center',
              maxWidth: 520,
              margin: '2rem auto'
            }}
          >
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏥</div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
              No Clinics Found Matching Criteria
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              We could not find any clinics matching your current search parameters. Try expanding your distance radius or clearing specialized filters.
            </p>
            <button onClick={resetAllFilters} className="btn btn-primary">
              <RotateCcw size={16} /> Reset All Search Filters
            </button>
          </div>
        )}
      </div>

      {/* BOOK APPOINTMENT MODAL */}
      {selectedClinicForBooking && (
        <Modal
          isOpen={!!selectedClinicForBooking}
          onClose={() => setSelectedClinicForBooking(null)}
          title={`Book Appointment • ${selectedClinicForBooking.name}`}
          maxWidth={580}
        >
          <form onSubmit={handleBookingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div style={{ padding: '10px 14px', background: 'var(--teal-subtle)', borderRadius: '12px', border: '1px solid rgba(13, 148, 136, 0.2)' }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--teal-dark)' }}>{selectedClinicForBooking.leadDoctor}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{selectedClinicForBooking.address}</div>
            </div>

            {selectedDoctorForBooking && (
              <div style={{ padding: '8px 12px', background: 'rgba(6, 182, 212, 0.1)', borderRadius: '10px', fontSize: '0.82rem', color: '#0369a1', fontWeight: 600 }}>
                Doctor Selected: <strong>{selectedDoctorForBooking.doctor_name}</strong> ({selectedDoctorForBooking.specialization}) • Consultation Fee: ${selectedDoctorForBooking.consultation_fee}
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Patient Full Name</label>
              <input
                type="text"
                value={bookingData.patientName}
                onChange={(e) => setBookingData({ ...bookingData, patientName: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Phone Number</label>
              <input
                type="tel"
                value={bookingData.phone}
                onChange={(e) => setBookingData({ ...bookingData, phone: e.target.value })}
                className="input-field"
                placeholder="+1 (555) 000-0000"
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Preferred Date</label>
              <input
                type="date"
                value={bookingData.date}
                onChange={(e) => setBookingData({ ...bookingData, date: e.target.value })}
                className="input-field"
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Select Available Consultation Time Slot
              </label>
              {doctorSlots.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '8px', maxHeight: '140px', overflowY: 'auto', padding: '4px' }}>
                  {doctorSlots.map(s => (
                    <button
                      key={s.time}
                      type="button"
                      disabled={!s.is_available}
                      onClick={() => setBookingData({ ...bookingData, time: s.time })}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '8px',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        background: bookingData.time === s.time ? 'var(--teal-primary)' : s.is_available ? '#f8fafc' : '#fee2e2',
                        color: bookingData.time === s.time ? '#ffffff' : s.is_available ? 'var(--text-main)' : '#ef4444',
                        border: bookingData.time === s.time ? '1px solid var(--teal-primary)' : '1px solid var(--card-border)',
                        cursor: s.is_available ? 'pointer' : 'not-allowed',
                        textDecoration: s.is_available ? 'none' : 'line-through'
                      }}
                      title={s.is_available ? 'Available' : 'Already Booked by Another Patient'}
                    >
                      {s.time} {s.is_available ? '' : '✕'}
                    </button>
                  ))}
                </div>
              ) : (
                <select
                  value={bookingData.time}
                  onChange={(e) => setBookingData({ ...bookingData, time: e.target.value })}
                  className="select-field"
                >
                  <option>09:00 AM</option>
                  <option>09:30 AM</option>
                  <option>10:00 AM</option>
                  <option>10:30 AM</option>
                  <option>11:00 AM</option>
                  <option>11:30 AM</option>
                  <option>02:00 PM</option>
                  <option>02:30 PM</option>
                  <option>03:00 PM</option>
                  <option>03:30 PM</option>
                  <option>04:00 PM</option>
                  <option>04:30 PM</option>
                </select>
              )}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Reason for Visit / Treatment</label>
              <input
                type="text"
                value={bookingData.reason}
                onChange={(e) => setBookingData({ ...bookingData, reason: e.target.value })}
                className="input-field"
                placeholder="e.g. Toothache, Scaling, Braces Consultation..."
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '0.5rem' }}>
              <button
                type="button"
                onClick={() => { setSelectedClinicForBooking(null); setSelectedDoctorForBooking(null); }}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingBooking}
                className="btn btn-primary"
              >
                {isSubmittingBooking ? 'Securing Slot...' : 'Confirm Appointment Request'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
